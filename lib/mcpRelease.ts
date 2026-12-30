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
/** No version: a reader sees a name, and it never trails the release. In a release's first 24 hours the Harness
 *  takes the one before it, which works too; `setup dsh` names the exact version itself. */
export const DSH_PACKAGE = "oltc-selector-dsh";
export const MCP_FILE_SIZE = (assets.js / 1e6).toFixed(1) + " MB";

export const mcpFileUrl = (name: string) => `${base}/${name}`;
export const MCP_DOCS_URL = `${RELEASE_REPO}/blob/master/docs/mcp.md`;
/** The image name inside both Docker archives. */
export const MCP_IMAGE = `oltc-mcp:${DOWNLOAD_VERSION}`;
