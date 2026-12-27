"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowRightIcon, ChevronLeftIcon, ChevronRightIcon, PlusIcon, TrashIcon } from "@/components/ui/icons";
import { addPhoto, photoTypes, usePhotoUrl } from "@/lib/admin/photos";
import { imagePath } from "@/lib/catalog";
import { photoLibrary } from "./ui";
import styles from "./admin.module.css";

const MAX_PHOTOS = 8;

function Photo({ image, index, count, onMove, onRemove }: { image: string; index: number; count: number; onMove: (by: number) => void; onRemove: () => void }) {
  const url = usePhotoUrl(image);
  const name = `photo ${index + 1}`;
  return (
    <li>
      {url ? <Image src={url} alt={`Photo ${index + 1}`} width={240} height={240} /> : <span className={styles.photoMissing}>Photo not found</span>}
      {index === 0 && <b>Main photo</b>}
      <div>
        <button type="button" disabled={index === 0} onClick={() => onMove(-1)} aria-label={`Move ${name} earlier`}><ChevronLeftIcon size={18} /></button>
        <button type="button" disabled={index === count - 1} onClick={() => onMove(1)} aria-label={`Move ${name} later`}><ChevronRightIcon size={18} /></button>
        <button type="button" onClick={onRemove} aria-label={`Remove ${name}`}><TrashIcon size={18} /></button>
      </div>
    </li>
  );
}

export function PhotoManager({ photos, onChange, error }: { photos: string[]; onChange: (update: (photos: string[]) => string[]) => void; error?: string }) {
  const [adding, setAdding] = useState(false);
  const [over, setOver] = useState(false);
  const [problems, setProblems] = useState<string[]>([]);
  const room = MAX_PHOTOS - photos.length;

  const upload = async (files: File[]) => {
    if (!files.length || adding) return;
    setAdding(true);
    const found: string[] = [];
    if (files.length > room) found.push(`A product can have ${MAX_PHOTOS} photos, so ${files.length - room} ${files.length - room === 1 ? "was" : "were"} left out.`);
    for (const file of files.slice(0, Math.max(0, room))) {
      const result = await addPhoto(file);
      if ("error" in result) found.push(result.error);
      else onChange((all) => [...all, result.ref]);
    }
    setProblems(found);
    setAdding(false);
  };
  const move = (index: number, by: number) => onChange((all) => {
    const next = [...all];
    [next[index], next[index + by]] = [next[index + by], next[index]];
    return next;
  });

  return (
    <div className={styles.form}>
      {photos.length > 0 && <ul className={styles.photos}>{photos.map((image, i) => <Photo key={image} image={image} index={i} count={photos.length} onMove={(by) => move(i, by)} onRemove={() => onChange((all) => all.filter((x) => x !== image))} />)}</ul>}
      <label
        className={styles.dropzone}
        data-over={over || undefined}
        data-invalid={error ? "" : undefined}
        aria-disabled={room <= 0 || undefined}
        onDragOver={(event) => { event.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(event) => { event.preventDefault(); setOver(false); void upload([...event.dataTransfer.files]); }}
      >
        <input type="file" name="photos" accept={photoTypes.join(",")} multiple disabled={adding || room <= 0} aria-invalid={error ? true : undefined} aria-describedby="photo-help" onChange={(event) => { const files = [...(event.target.files ?? [])]; event.target.value = ""; void upload(files); }} />
        <PlusIcon size={24} />
        <strong>{adding ? "Adding photos…" : room <= 0 ? "All 8 photo spaces are used" : "Upload photos"}</strong>
        <span>Choose files or drag them here</span>
      </label>
      <div role="alert">{[...(error && !photos.length ? [error] : []), ...problems].map((text) => <p key={text} className={styles.error}>{text}</p>)}</div>
      <p id="photo-help" className={`${styles.muted} ${styles.small}`}>JPEG, PNG or WebP, up to 20 MB each. The first photo is the main one. Uploads are kept in this browser until a backend is connected.</p>
      <details className={styles.library}>
        <summary>Use a photo already in the project<ArrowRightIcon size={16} /></summary>
        <div>{photoLibrary.filter((image) => !photos.includes(image)).map((image) => <button key={image} type="button" disabled={room <= 0} onClick={() => onChange((all) => [...all, image])} aria-label={`Add the ${image} photo`}><Image src={imagePath(image)} alt="" width={96} height={96} /></button>)}</div>
      </details>
    </div>
  );
}
