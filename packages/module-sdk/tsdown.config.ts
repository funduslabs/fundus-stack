import { defineConfig, type UserConfig } from "tsdown";

// Tests are not part of the published package.
const shared = { format: "esm", tsconfig: "tsconfig.build.json", dts: true, fixedExtension: false } as const;

const config: UserConfig[] = defineConfig([
  {
    ...shared,
    entry: ["src/index.ts", "src/components.ts", "src/host.ts", "src/fakes.ts"],
    platform: "browser",
  },
  // The Rsbuild preset runs in the build of a module, the others in Storybook's, Vitest's and Playwright's Node.js.
  {
    ...shared,
    entry: ["src/build.ts", "src/storybook.ts", "src/vitest.ts", "src/playwright.ts"],
    platform: "node",
  },
]);
export default config;
