import { defineConfig } from "vitest/config";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  // Next keeps JSX for its own compiler (tsconfig); a test that draws a component needs it turned.
  oxc: { jsx: { runtime: "automatic" } },
  test: {
    environment: "node",
    include: ["lib/**/*.test.ts", "dsh-plugin/**/*.test.ts"],
    // Spawned CLI runs in tests must not call the npm registry.
    env: { OLTC_NO_UPDATE_CHECK: "1" },
  },
  resolve: {
    alias: {
      "@": root,
    },
  },
});
