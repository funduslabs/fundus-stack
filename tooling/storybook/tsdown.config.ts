import { defineConfig, type UserConfig } from "tsdown";

const config: UserConfig = defineConfig({
  entry: ["src/index.ts", "src/main.ts", "src/playwright.ts", "src/vitest.ts"],
  format: "esm",
  dts: true,
  fixedExtension: false,
});
export default config;
