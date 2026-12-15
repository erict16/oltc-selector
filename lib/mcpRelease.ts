import { assetNames, fallbackAssets } from "./downloadAssets";

const assets: typeof fallbackAssets = process.env.NEXT_PUBLIC_OLTC_ASSETS
  ? JSON.parse(process.env.NEXT_PUBLIC_OLTC_ASSETS)
  : fallbackAssets;
export const DOWNLOAD_VERSION = assets.version;
export const RELEASE_REPO = "https://github.com/erict16/oltc-selector";
export const RELEASE_TAG = `v${DOWNLOAD_VERSION}`;
const base = `${RELEASE_REPO}/releases/download/${RELEASE_TAG}`;
const { zip, ...files } = assetNames(DOWNLOAD_VERSION);
export const MCP_FILES = files;
export const DSH_FILE = zip;
export const DSH_PACKAGE = "oltc-selector-dsh";
export const DSH_FILE_SIZE = (assets.zip / 1e6).toFixed(1) + " MB";
export const MCP_FILE_SIZE = (assets.js / 1e6).toFixed(1) + " MB";

export const mcpFileUrl = (name: string) => `${base}/${name}`;
export const RELEASES_URL = `${RELEASE_REPO}/releases`;
export const MCP_DOCS_URL = `${RELEASE_REPO}/blob/master/docs/mcp.md`;
/** The image name inside both Docker archives. */
export const MCP_IMAGE = `oltc-mcp:${DOWNLOAD_VERSION}`;
