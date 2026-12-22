import { defineConfig, type UserConfig } from "tsdown";

const config: UserConfig = defineConfig({
  entry: ["src/index.ts", "src/reference.ts"],
  format: "esm",
  platform: "node",
  dts: true,
  fixedExtension: false,
});
export default config;
