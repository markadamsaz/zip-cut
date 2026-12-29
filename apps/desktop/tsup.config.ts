import { readFile } from "node:fs/promises";
import { defineConfig } from "tsup";

export default defineConfig({
  entry: {
    "main/index": "src/main/index.ts",
    "preload/index": "src/preload/index.ts",
    "preload/zip": "src/preload/zip.ts",
    "aurora-host/index": "src/aurora-host/index.ts",
    // Standalone stdio->HTTP MCP shim spawned by external clients (Claude
    // Desktop / Cursor / Cline). Electron-free so it runs under plain node.
    "mcp-shim/index": "src/mcp-shim/index.ts",
  },
  format: ["cjs"],
  platform: "node",
  target: "node18",
  // Only electron is provided by the runtime. Everything else is bundled into the main
  // process so the packaged asar needs no JS node_modules (pnpm's symlinked store is
  // not fully copied into the asar).
  external: ["electron"],
  noExternal: ["zod", "@openreel/i18n"],
  // Keep the full dictionaries as JSON in the asar. The CommonJS entry should
  // parse only the selected language, using require() for the copied JSON.
  esbuildOptions(options) {
    options.supported = { ...options.supported, "dynamic-import": false };
  },
  esbuildPlugins: [{
    name: "desktop-dictionaries",
    setup(build) {
      build.onLoad(
        { filter: /[\\/]packages[\\/]i18n[\\/]src[\\/][a-z]{2}(-[A-Z]{2})?\.json$/ },
        async ({ path }) => ({ contents: await readFile(path), loader: "copy" }),
      );
    },
  }],
  clean: true,
  minify: true,
  // Keep function/class names so crash stacks and Function.name stay useful.
  keepNames: true,
  // Maps are excluded from the packaged app by electron-builder.yml.
  sourcemap: true,
});
