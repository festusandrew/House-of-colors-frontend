/** The backend's address, as the browser sees it. */
export const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api").replace(/\/$/, "");

export type PageInfo = { number: number; limit: number; total: number; pages: number };
export type Payload<T> = { data: T; page?: PageInfo; counts?: Record<string, number> };

/** A refusal from the backend. The message is written for people, so pages can show it. */
export class ApiError extends Error {
  constructor(message: string, readonly status: number, readonly code = "", readonly fields: Record<string, string> = {}) {
    super(message);
  }
}

async function request<T>(method: string, path: string, body?: unknown): Promise<Payload<T>> {
  const isFile = body instanceof FormData;
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      credentials: "include",
      cache: "no-store",
      ...(body === undefined ? {} : { body: isFile ? body : JSON.stringify(body), headers: isFile ? undefined : { "Content-Type": "application/json" } }),
    });
  } catch {
    throw new ApiError("We couldn’t reach the store. Check your connection and try again.", 0, "offline");
  }
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new ApiError(payload.message || "Something went wrong. Please try again.", response.status, payload.code, payload.fields);
  return payload;
}

/** Calls to the backend from the browser, with the shopper's or staff member's session. */
export const api = {
  get: <T>(path: string) => request<T>("GET", path),
  post: <T = unknown>(path: string, body?: unknown) => request<T>("POST", path, body),
  put: <T = unknown>(path: string, body?: unknown) => request<T>("PUT", path, body),
  patch: <T = unknown>(path: string, body?: unknown) => request<T>("PATCH", path, body),
  delete: <T = unknown>(path: string) => request<T>("DELETE", path),
};

export const messageOf = (error: unknown) => (error instanceof ApiError ? error.message : "Something went wrong. Please try again.");
/** Asking again only helps when the backend was unreachable or failed, not when it said no. */
export const worthRetrying = (error: unknown) => !(error instanceof ApiError) || error.status === 0 || error.status >= 500;

/** For changing a password: the backend answers a wrong current one the same way as a failed sign-in. */
export const isWrongPassword = (error: unknown) => error instanceof ApiError && error.code === "wrong_details";
export const fieldsOf = (error: unknown) => (error instanceof ApiError ? error.fields : {});
