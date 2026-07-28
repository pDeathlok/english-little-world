import path from "node:path";
import { defineConfig, type Plugin, type ResolvedConfig } from "vite";
import react from "@vitejs/plugin-react";
import { generateServiceWorker } from "./scripts/build-service-worker.mjs";

function versionedServiceWorker(): Plugin {
  let config: ResolvedConfig;
  return {
    name: "generate-versioned-service-worker",
    apply: "build",
    configResolved(resolvedConfig) {
      config = resolvedConfig;
    },
    async closeBundle() {
      await generateServiceWorker({
        outDir: path.resolve(config.root, config.build.outDir),
        sourcePath: path.resolve(config.publicDir, "sw.js")
      });
    }
  };
}

export default defineConfig({
  plugins: [react(), versionedServiceWorker()],
  server: {
    port: 5173
  },
  test: {
    environment: "node"
  }
});
