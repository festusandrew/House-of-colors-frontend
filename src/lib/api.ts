const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api").replace(/\/$/, "");

export async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    credentials: "include",
    headers: { "Content-Type": "application/json", ...init?.headers },
    cache: "no-store",
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.message || `Request failed (${response.status})`);
  return payload;
}

export const api = {
  products: {
    list: (query = "") => apiRequest<{ data: unknown[] }>(`/products${query}`),
    get: (key: string) => apiRequest<{ data: { product: unknown } }>(`/products/${encodeURIComponent(key)}`),
  },
};

/** True once NEXT_PUBLIC_API_URL points at a backend. */
export const isBackendConnected = Boolean(process.env.NEXT_PUBLIC_API_URL);

/**
 * Sends a simple form to the backend. Returns "not-connected" when there is no
 * backend, so forms never claim to have sent something they did not.
 * The paths (/newsletter, /contact) are assumptions to match to the real API.
 */
export async function sendForm(path: "/newsletter" | "/contact", data: Record<string, string>) {
  if (!isBackendConnected) return "not-connected" as const;
  try {
    await apiRequest(path, { method: "POST", body: JSON.stringify(data) });
    return "sent" as const;
  } catch {
    return "failed" as const;
  }
}
