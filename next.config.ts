import type { NextConfig } from "next";
const config: NextConfig = process.env.GITHUB_PAGES_BUILD
  ? { output: "export", basePath: "/testproject", images: { unoptimized: true } }
  : { cacheComponents: true, partialPrefetching: true };
export default config;