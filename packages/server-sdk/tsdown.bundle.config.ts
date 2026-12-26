import { defineConfig, type UserConfig } from "tsdown";

/**
 * The static server in one file with every dependency, for an image that runs the server with
 * Node.js alone: `pnpm --filter @fundusstack/server-sdk build:bundle`
 * writes `bundle/static.js`.
 */
const config: UserConfig = defineConfig({
  entry: ["src/static.ts"],
  format: "esm",
  platform: "node",
  outDir: "bundle",
  dts: false,
  fixedExtension: false,
  noExternal: [/.*/u],
});
export default config;
