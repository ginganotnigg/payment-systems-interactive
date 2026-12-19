import { defineConfig } from "vitest/config";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      "@payment/sim-engine": path.resolve(dir, "../../packages/sim-engine/src/index.ts"),
      "@payment/ui-kit": path.resolve(dir, "../../packages/ui-kit/src/index.ts"),
    },
  },
  test: {
    include: ["src/**/*.test.ts"],
  },
});
