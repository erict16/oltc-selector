import { APP_VERSION } from "./appVersion";

/** Where the MCP files of this version are: the GitHub release that
 *  `.github/workflows/release.yml` makes from the tag v<version>. The
 *  workflow names the files the same way (lib/mcpRelease.test.ts). */
export const RELEASE_REPO = "https://github.com/erict16/oltc-selector";
export const RELEASE_TAG = `v${APP_VERSION}`;
const base = `${RELEASE_REPO}/releases/download/${RELEASE_TAG}`;

export const MCP_FILES = {
  js: `oltc-mcp-${APP_VERSION}.js`,
  amd64: `oltc-mcp-${APP_VERSION}-docker-amd64.tar.gz`,
  arm64: `oltc-mcp-${APP_VERSION}-docker-arm64.tar.gz`,
} as const;

export const mcpFileUrl = (name: string) => `${base}/${name}`;
export const RELEASES_URL = `${RELEASE_REPO}/releases`;
export const MCP_DOCS_URL = `${RELEASE_REPO}/blob/master/docs/mcp.md`;
/** The image name inside both Docker archives. */
export const MCP_IMAGE = `oltc-mcp:${APP_VERSION}`;
/** The DeepSeek Harness plugin of this version (#113), made by
 *  `scripts/pack-dsh.mjs` and uploaded by the same release workflow. */
/** The plugin on npm (2026-12-11 Eric): added by this name, DeepSeek Harness
 *  checks and installs its updates. The zip is for a computer with no internet. */
export const DSH_PACKAGE = "oltc-selector-dsh";
export const DSH_FILE = `${DSH_PACKAGE}-${APP_VERSION}.zip`;
/** Size of that zip, shown in small type after 「下载离线安装包」 (2026-12-13
 *  Eric). `npm run pack:dsh` says when the zip it makes no longer matches. */
export const DSH_FILE_SIZE = "1.0 MB";
export const DSH_DOCS_URL = `${RELEASE_REPO}/blob/master/docs/dsh.md`;
