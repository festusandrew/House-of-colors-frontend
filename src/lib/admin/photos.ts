"use client";

import { useEffect, useSyncExternalStore } from "react";
import { imagePath } from "@/lib/catalog";

/**
 * Photos uploaded in the admin. They are too big for localStorage, so they are
 * kept in this browser's IndexedDB. A gallery lists them as "upload:<id>",
 * next to the names of photos that ship with the project. To connect a backend,
 * send the prepared file in `addPhoto` to it and store the address it returns.
 */
const PREFIX = "upload:";
const MAX_SIDE = 1800;
const MAX_BYTES = 20 * 1024 * 1024;
export const photoTypes = ["image/jpeg", "image/png", "image/webp"];
const isUpload = (ref: string) => ref.startsWith(PREFIX);

function database() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("hoc-admin", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("photos");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function run<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest<T>) {
  const db = await database();
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = db.transaction("photos", mode);
      const request = action(transaction.objectStore("photos"));
      // Wait for the whole transaction, so a full disk is reported as a failure.
      transaction.oncomplete = () => resolve(request.result);
      transaction.onerror = transaction.onabort = () => reject(transaction.error ?? request.error);
    });
  } finally {
    db.close();
  }
}

const urls = new Map<string, string>();
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };
function remember(ref: string, blob: Blob) {
  if (!urls.has(ref)) urls.set(ref, URL.createObjectURL(blob));
  listeners.forEach((listener) => listener());
}

/** Address of a photo, or null while an uploaded one loads or if it is gone. */
export function usePhotoUrl(ref: string | undefined) {
  const url = useSyncExternalStore(subscribe, () => (ref ? urls.get(ref) ?? null : null), () => null);
  useEffect(() => {
    if (!ref || !isUpload(ref) || urls.has(ref)) return;
    run<Blob | undefined>("readonly", (store) => store.get(ref)).then((blob) => blob && remember(ref, blob), () => undefined);
  }, [ref]);
  return !ref ? null : isUpload(ref) ? url : imagePath(ref);
}

/** Shrinks and re-encodes, which also drops hidden details such as where a photo was taken. */
async function prepare(file: File) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d")!;
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise<Blob>((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("No image data"))), "image/jpeg", 0.88));
}

/** Saves one photo and returns its reference, or a message to show. */
export async function addPhoto(file: File): Promise<{ ref: string } | { error: string }> {
  if (!photoTypes.includes(file.type)) return { error: `${file.name} isn’t a JPEG, PNG or WebP photo.` };
  if (file.size > MAX_BYTES) return { error: `${file.name} is larger than 20 MB.` };
  let blob: Blob;
  try {
    blob = await prepare(file);
  } catch {
    return { error: `${file.name} couldn’t be opened. It may be damaged.` };
  }
  const ref = PREFIX + crypto.randomUUID();
  try {
    await run("readwrite", (store) => store.put(blob, ref));
  } catch {
    return { error: `${file.name} couldn’t be saved. This browser may be out of space or in private mode.` };
  }
  remember(ref, blob);
  return { ref };
}

/** Deletes uploaded photos by reference. Project photos are never touched. */
export async function deletePhotos(refs: string[]) {
  for (const ref of refs.filter(isUpload)) {
    await run("readwrite", (store) => store.delete(ref)).catch(() => undefined);
    const url = urls.get(ref);
    urls.delete(ref);
    if (url) URL.revokeObjectURL(url);
  }
  listeners.forEach((listener) => listener());
}
