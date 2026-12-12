import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@payment/sim-engine": path.resolve(dir, "../../packages/sim-engine/src/index.ts"),
      "@payment/ui-kit": path.resolve(dir, "../../packages/ui-kit/src/index.ts"),
      "@payment/ui-kit/styles.css": path.resolve(dir, "../../packages/ui-kit/src/styles.css"),
    },
  },
  server: {
    port: 5173,
  },
});