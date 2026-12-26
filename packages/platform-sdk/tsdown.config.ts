import { defineConfig, type UserConfig } from "tsdown";

// Every entry also runs in a browser, so none may need a platform.
const config: UserConfig = defineConfig({
  entry: ["src/index.ts", "src/react.ts", "src/core.ts", "src/api.ts", "src/manifest.ts", "src/secrets.ts"],
  format: "esm",
  platform: "neutral",
  dts: true,
  fixedExtension: false,
});
export default config;
