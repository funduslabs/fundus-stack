import { defineConfig } from "tsdown";

export default defineConfig({
  entry: ["src/index.ts", "src/host.ts", "src/testing/index.ts"],
  format: "esm",
  platform: "browser",
  // Tests are not part of the published package.
  tsconfig: "tsconfig.build.json",
  dts: true,
  fixedExtension: false,
});
