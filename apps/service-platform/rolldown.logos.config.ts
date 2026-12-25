import { readFile } from "node:fs/promises";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "rolldown";

/** The WebAssembly of the image library, its licence and the notices of the packages compiled into it. */
const wasm = fileURLToPath(import.meta.resolve("@cf-wasm/photon/photon.wasm"));
const FILES = [wasm, join(dirname(wasm), "../../LICENSE.md"), "IMAGE-LIBRARY-NOTICES.txt"];

/**
 * Builds the program that converts logos beside the service, as
 * `rolldown.commands.config.ts` builds the server commands: a folder with
 * everything it reads, because it may read nothing else.
 */
export default defineConfig({
  input: { convertLogo: "src/modules/tenancy/services/convertLogo.ts" },
  platform: "node",
  output: { dir: ".output/logos", entryFileNames: "[name].mjs", format: "esm", sourcemap: true },
  plugins: [
    {
      name: "image-library",
      async generateBundle() {
        for (const file of FILES) {
          this.emitFile({ type: "asset", fileName: basename(file), source: await readFile(file) });
        }
      },
    },
  ],
});
