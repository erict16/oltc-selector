import { assetNames, fallbackAssets } from "./downloadAssets";

const assets: typeof fallbackAssets = process.env.NEXT_PUBLIC_OLTC_ASSETS
  ? JSON.parse(process.env.NEXT_PUBLIC_OLTC_ASSETS)
  : fallbackAssets;
export const DOWNLOAD_VERSION = assets.version;
const RELEASE_REPO = "https://github.com/erict16/oltc-selector";
export const RELEASE_TAG = `v${DOWNLOAD_VERSION}`;
const base = `${RELEASE_REPO}/releases/download/${RELEASE_TAG}`;
const { zip, ...files } = assetNames(DOWNLOAD_VERSION);
export const MCP_FILES = files;
export const DSH_FILE = zip;
/** With its version: DeepSeek Harness passes over a release younger than 24 hours and takes an older one. */
export const DSH_PACKAGE = `oltc-selector-dsh@${DOWNLOAD_VERSION}`;
export const MCP_FILE_SIZE = (assets.js / 1e6).toFixed(1) + " MB";

export const mcpFileUrl = (name: string) => `${base}/${name}`;
export const MCP_DOCS_URL = `${RELEASE_REPO}/blob/master/docs/mcp.md`;
/** The image name inside both Docker archives. */
export const MCP_IMAGE = `oltc-mcp:${DOWNLOAD_VERSION}`;
