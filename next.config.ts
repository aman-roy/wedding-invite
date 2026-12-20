import type { NextConfig } from "next";

// Static export for GitHub Pages. BASE_PATH is the repo name ("/<repo>") when served from
// https://<user>.github.io/<repo>/; leave it empty for a custom domain or local preview.
const basePath = process.env.BASE_PATH ?? "";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  // hide the Next.js dev badge in the corner while running `npm run dev`
  devIndicators: false,
};

export default nextConfig;
