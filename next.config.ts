import type { NextConfig } from "next";

// Character avatars are loaded with `unoptimized` (see CharacterCard.tsx) so
// the browser fetches them directly from rickandmortyapi.com instead of
// proxying through Next's image optimizer - a burst of never-before-seen
// avatars (e.g. paginating to a fresh page) was enough to 429 our own
// server's proxy. Direct browser requests spread across each visitor's
// connection instead of funneling through one process, and the origin
// already sends a 90-day immutable Cache-Control header, so there's no
// optimizer cache config needed here anymore.
const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "rickandmortyapi.com",
      },
    ],
  },
};

export default nextConfig;
