import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Old section URLs from the first prototype keep working.
  async redirects() {
    return [
      { source: "/portfolio", destination: "/", permanent: false },
      { source: "/entdecken", destination: "/maerkte", permanent: false },
      { source: "/vergleich", destination: "/maerkte/vergleich", permanent: false },
      { source: "/profil", destination: "/einstellungen", permanent: false },
    ];
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
