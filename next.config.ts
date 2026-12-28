import type { NextConfig } from "next";

const apiUrl = new URL(process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api");
/** Where uploaded photos are served from: the backend itself, or MEDIA_URL when they are in cloud storage. */
const mediaUrl = (process.env.MEDIA_URL || apiUrl.origin).replace(/\/$/, "");

const nextConfig: NextConfig = {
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
