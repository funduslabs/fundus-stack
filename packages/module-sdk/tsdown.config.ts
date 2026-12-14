import { defineConfig } from "tsdown";

// Tests are not part of the published package.
const shared = { format: "esm", tsconfig: "tsconfig.build.json", dts: true, fixedExtension: false } as const;

export default defineConfig([
  { ...shared, entry: ["src/index.ts", "src/host.ts", "src/testing/index.ts"], platform: "browser" },
  // The Rsbuild preset runs in Node.js, in the build of a module.
  { ...shared, entry: ["src/build.ts"], platform: "node" },
]);
