/** Last verified complete release, also used for offline builds. */
export const fallbackAssets = { version: "3.3.3", js: 4499321, zip: 1052085 };

export function assetNames(version: string) {
  return {
    js: `oltc-mcp-${version}.js`,
    amd64: `oltc-mcp-${version}-docker-amd64.tar.gz`,
    arm64: `oltc-mcp-${version}-docker-arm64.tar.gz`,
    zip: `oltc-selector-dsh-${version}.zip`,
  };
}

type Release = {
  tag_name: string;
  draft?: boolean;
  prerelease?: boolean;
  assets: { name: string; size: number; state: string }[];
};

export function completeAssets(releases: Release[]) {
  for (const r of releases) {
    if (r.draft || r.prerelease || !/^v[0-9]+[.][0-9]+[.][0-9]+$/.test(r.tag_name)) continue;
    const version = r.tag_name.slice(1);
    const names = assetNames(version);
    const sizes = new Map(r.assets.filter(a => a.state === "uploaded" && a.size > 0).map(a => [a.name, a.size]));
    if (Object.values(names).every(name => sizes.has(name))) {
      return { version, js: sizes.get(names.js)!, zip: sizes.get(names.zip)! };
    }
  }
  return fallbackAssets;
}
