import { defineConfig, type UserConfig } from "tsdown";

const config: UserConfig = defineConfig({
  entry: ["src/environment.ts", "src/steps.ts", "src/fakes.ts", "src/contract.ts", "src/coverage.ts"],
  format: "esm",
  platform: "node",
  dts: true,
  fixedExtension: false,
});
export default config;
