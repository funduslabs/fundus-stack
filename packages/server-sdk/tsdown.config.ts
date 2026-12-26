import { defineConfig, type UserConfig } from "tsdown";

const config: UserConfig = defineConfig({
  entry: [
    "src/http.ts",
    "src/config.ts",
    "src/events.ts",
    "src/webhooks.ts",
    "src/spicedb.ts",
    "src/secrets.ts",
    "src/mail.ts",
    "src/mtls.ts",
    "src/static.ts",
    "src/approvals.ts",
    "src/pseudonymization.ts",
  ],
  format: "esm",
  platform: "node",
  dts: true,
  fixedExtension: false,
});
export default config;
