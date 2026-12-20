import type { NextConfig } from "next";

// Static export for GitHub Pages. BASE_PATH is the repo name ("/<repo>") when served from
// https://<user>.github.io/<repo>/; leave it empty for a custom domain or local preview.
const basePath = process.env.BASE_PATH ?? "";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: "export",
  basePath,
  // lets the page find files in public/ (the song) under the sub-path
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  trailingSlash: true,
  images: { unoptimized: true },
  // hide the Next.js dev badge in the corner while running `npm run dev`
  devIndicators: false,
};

export default nextConfig;
