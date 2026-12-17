import { defineConfig, type UserConfig } from "tsdown";

/**
 * One file with every dependency, for an image that runs the server with
 * Node.js alone: `pnpm --filter @fundusstack/static-server build:bundle`
 * writes `bundle/index.js`.
 */
const config: UserConfig = defineConfig({
  entry: ["src/index.ts"],
  format: "esm",
  platform: "node",
  outDir: "bundle",
  dts: false,
  fixedExtension: false,
  noExternal: [/.*/u],
});
export default config;
