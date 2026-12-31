import path from "node:path";
import type { NextConfig } from "next";

// A static site for GitHub Pages. PAGES_BASE_PATH is "/mitipatro" in the
// deploy workflow and empty for local development.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath: process.env.PAGES_BASE_PATH ?? "",
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: process.env.PAGES_BASE_PATH ?? "" },
  turbopack: {
    // The repo root, so the page reads the same calendar.json as the Python package.
    root: path.join(__dirname, ".."),
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
