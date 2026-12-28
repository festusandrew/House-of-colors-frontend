import type { NextConfig } from "next";

const apiUrl = new URL(process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api");
/** Where uploaded photos are served from: the backend itself, or MEDIA_URL when they are in cloud storage. */
const mediaUrl = (process.env.MEDIA_URL || apiUrl.origin).replace(/\/$/, "");

const dev = process.env.NODE_ENV === "development";
/**
 * What browsers may load and do on every page. Scripts, forms and requests stay on this site,
 * so code slipped into a page couldn't send anything elsewhere. No other site can show these pages in a frame.
 */
const policy = [
  "default-src 'self'",
  // Next.js starts prerendered pages with scripts inside the page, so those are allowed. Scripts in attributes, the usual way in, are not.
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "script-src-attr 'none'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  `connect-src 'self' ${apiUrl.origin}${dev ? " ws:" : ""}`,
  "font-src 'self'",
  "object-src 'none'",
  "frame-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  headers: async () => [{ source: "/:path*", headers: [
    { key: "Content-Security-Policy", value: policy },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
    { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  ] }],
  cacheComponents: true,
  partialPrefetching: true,
  // Photo uploads pass through src/proxy.ts, and can be 20 MB.
  experimental: { proxyClientMaxBodySize: "21mb" },
  images: {
    remotePatterns: [new URL(`${mediaUrl}/media/**`)],
    // Next.js refuses photos from this computer by default. Only a backend running here needs it.
    dangerouslyAllowLocalIP: ["localhost", "127.0.0.1"].includes(new URL(mediaUrl).hostname),
  },
};

export default nextConfig;
