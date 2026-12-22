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
