import { completeAssets, fallbackAssets } from "./lib/downloadAssets";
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
  // app/styles builds the page CSS at render time with lightningcss (native).
  serverExternalPackages: ["lightningcss"],
  basePath,
  assetPrefix: basePath ? `${basePath}/` : undefined,
  env: { NEXT_PUBLIC_BASE_PATH: basePath, NEXT_PUBLIC_EMBED: embed ? "1" : "" },
};

// Resolve once during static export. No requests from the embedded plugin or visitors.
export default async function config(): Promise<NextConfig> {
  let assets = fallbackAssets;
  if (!embed) {
    try {
      const res = await fetch("https://api.github.com/repos/erict16/oltc-selector/releases?per_page=10", {
        signal: AbortSignal.timeout(5000),
      });
      if (!res.ok) throw new Error(String(res.status));
      assets = completeAssets(await res.json());
    } catch {
      console.warn("Using verified offline downloads v" + assets.version);
    }
  }
  return { ...nextConfig, env: { ...nextConfig.env, NEXT_PUBLIC_OLTC_ASSETS: JSON.stringify(assets) } };
}
