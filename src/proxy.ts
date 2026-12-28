import { NextResponse, type NextRequest } from "next/server";

/**
 * Passes /api requests on to the backend when API_URL is set. Shoppers then only ever
 * talk to this website, so sign-in cookies work even when the backend is hosted elsewhere.
 */
export function proxy(request: NextRequest) {
  const { API_URL, WEBSITE_KEY } = process.env;
  if (!API_URL) return NextResponse.next();
  const headers = new Headers(request.headers);
  // The backend only believes these two together, and never from a visitor.
  headers.delete("x-website-key");
  headers.delete("x-visitor-ip");
  if (WEBSITE_KEY) {
    headers.set("x-website-key", WEBSITE_KEY);
    headers.set("x-visitor-ip", request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown");
  }
  const { pathname, search } = request.nextUrl;
  return NextResponse.rewrite(new URL(API_URL.replace(/\/api\/?$/, "") + pathname + search), { request: { headers } });
}

export const config = { matcher: "/api/:path*" };
