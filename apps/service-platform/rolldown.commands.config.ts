import { defineConfig } from "rolldown";

/**
 * Builds the server commands (`src/commands/`) beside the service, so the
 * image runs them with `node` alone. Runs after `nitro build`, which empties
 * `.output/`.
 */
export default defineConfig({
  input: "src/commands/index.ts",
  platform: "node",
  output: { dir: ".output/commands", entryFileNames: "index.mjs", format: "esm", sourcemap: true },
});
