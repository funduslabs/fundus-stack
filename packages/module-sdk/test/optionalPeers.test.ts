// @vitest-environment node
import { rm } from "node:fs/promises";
import { join } from "node:path";
import { createRsbuild } from "@rsbuild/core";
import { pluginReact } from "@rsbuild/plugin-react";
import { afterAll, describe, expect, it } from "vitest";
import { emittedFiles, sampleModule, scratchOf } from "./buildHelpers.ts";

const SCRATCH = scratchOf("optionalPeers");

/** The optional peers of the SDK, each resolved to a folder that does not exist: an app that installed none of them. */
const MISSING = Object.fromEntries(
  ["axe-core", "msw", "playwright", "vite", "vitest"].map((name) => [name, join(SCRATCH, "missing", name)]),
);

/** A page that uses the browser entries, `/testing` with its MSW loader among them, as the development host of `pnpm dev` does. */
const PAGE = [
  'import { defineModule } from "@fundusstack/module-sdk";',
  'import { createPluginRegistry } from "@fundusstack/module-sdk/host";',
  'import { mockApiLoader, mountDevHost } from "@fundusstack/module-sdk/testing";',
  "console.log([defineModule, createPluginRegistry, mockApiLoader, mountDevHost].length);",
  "",
].join("\n");

afterAll(async () => {
  await rm(SCRATCH, { recursive: true, force: true });
});

describe("the optional peers msw, vite, vitest, playwright and axe-core", () => {
  it("are not needed to build an app that imports the browser entries", async () => {
    const root = await sampleModule(SCRATCH, "withoutPeers", { "src/index.ts": PAGE });
    const rsbuild = await createRsbuild({
      cwd: root,
      rsbuildConfig: {
        root,
        mode: "production",
        logLevel: "warn",
        plugins: [pluginReact()],
        source: { entry: { index: "./src/index.ts" } },
        resolve: { alias: MISSING },
        output: { distPath: { root: join(root, "dist") } },
      },
    });
    await rsbuild.build();
    expect(await emittedFiles(root)).toContain("index.html");
  }, 60_000);
});
