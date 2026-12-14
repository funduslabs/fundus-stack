import { defineConfig, type UserConfig } from "tsdown";

const config: UserConfig = defineConfig({
  entry: ["src/index.ts"],
  format: "esm",
  platform: "browser",
  // Stories and tests are not part of the published package.
  tsconfig: "tsconfig.build.json",
  dts: true,
});
export default config;
