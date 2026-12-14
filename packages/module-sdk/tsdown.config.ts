import { defineConfig, type UserConfig } from "tsdown";

// Tests are not part of the published package.
const shared = { format: "esm", tsconfig: "tsconfig.build.json", dts: true, fixedExtension: false } as const;

const config: UserConfig[] = defineConfig([
  { ...shared, entry: ["src/index.ts", "src/host.ts", "src/testing/index.ts"], platform: "browser" },
  // The Rsbuild preset runs in Node.js, in the build of a module.
  { ...shared, entry: ["src/build.ts"], platform: "node" },
]);
export default config;
