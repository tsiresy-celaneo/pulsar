import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Application interne derrière authentification : chaque page est rendue à la demande.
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
