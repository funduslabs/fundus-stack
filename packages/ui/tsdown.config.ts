import { defineConfig } from "tsdown";

export default defineConfig({
  entry: ["src/index.ts"],
  format: "esm",
  platform: "browser",
  // Stories and tests are not part of the published package.
  tsconfig: "tsconfig.build.json",
  dts: true,
});
