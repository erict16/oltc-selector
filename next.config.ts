import type { NextConfig } from "next";

/** GitHub project pages: https://erict16.github.io/oltc-selector/ */
const ghPages = process.env.GH_PAGES === "true";
/** The copy inside the DeepSeek Harness plugin (#113), served at the same path. */
const embed = process.env.OLTC_EMBED === "1";
const basePath = ghPages || embed ? "/oltc-selector" : "";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  basePath,
  assetPrefix: basePath ? `${basePath}/` : undefined,
  env: { NEXT_PUBLIC_BASE_PATH: basePath, NEXT_PUBLIC_EMBED: embed ? "1" : "" },
};

export default nextConfig;
