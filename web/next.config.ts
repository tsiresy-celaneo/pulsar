import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Application interne derrière authentification : chaque page est rendue à la demande.
  // Dépôt de pièces : 15 Mo maximum par fichier (D127).
  experimental: { serverActions: { bodySizeLimit: "16mb" } },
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
