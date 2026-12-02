import { mkdir, rm, symlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import {
  type ExposedAPIType,
  RSBUILD_PLUGIN_MODULE_FEDERATION_NAME,
} from "@module-federation/rsbuild-plugin";
import { type RsbuildPlugin, createRsbuild } from "@rsbuild/core";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { defineRemoteConfig } from "../src/index.ts";

// Below this package's node_modules, so the builds resolve the preset's dependencies.
const scratch = fileURLToPath(new URL("../node_modules/.cache/fundus-build-guards/", import.meta.url));

async function writeFiles(root: string, files: Record<string, string>) {
  for (const [path, content] of Object.entries(files)) {
    await mkdir(join(root, path, ".."), { recursive: true });
    await writeFile(join(root, path), content);
  }
}

const uiPackage = {
  "package.json": JSON.stringify({ name: "@funduslabs/ui", version: "0.1.0", main: "index.js" }),
  "index.js": "export const button = 'ui';\n",
};

/**
 * A remote whose own dependency `lib` imports `@funduslabs/ui`, which the
 * remote does not install itself, so the preset cannot share it.
 */
async function remoteWithTransitiveUi(name: string, linkUi: boolean): Promise<string> {
  const root = join(scratch, name);
  await writeFiles(root, {
    "src/routes.ts": "import { button } from 'lib';\nexport default { button };\n",
    "node_modules/lib/package.json": JSON.stringify({ name: "lib", version: "1.0.0", main: "index.js" }),
    "node_modules/lib/index.js": "export { button } from '@funduslabs/ui';\n",
  });
  const nested = join(root, "node_modules/lib/node_modules/@funduslabs/ui");
  if (linkUi) {
    // A workspace package: linked into node_modules, its real path outside of it.
    await writeFiles(join(scratch, `${name}-workspace/packages/ui`), uiPackage);
    await mkdir(join(nested, ".."), { recursive: true });
    await symlink(join(scratch, `${name}-workspace/packages/ui`), nested, "dir");
  } else {
    await writeFiles(nested, uiPackage);
  }
  return root;
}

async function buildRemote(root: string, plugins: RsbuildPlugin[] = []) {
  const rsbuild = await createRsbuild({
    cwd: root,
    rsbuildConfig: defineRemoteConfig(
      { slug: "sample", version: "1.0.0", routes: "./src/routes.ts" },
      { root, mode: "production", plugins, output: { distPath: { root: join(root, "dist") } } },
    ),
  });
  await rsbuild.build();
}

beforeAll(async () => {
  await rm(scratch, { recursive: true, force: true });
});

afterAll(async () => {
  await rm(scratch, { recursive: true, force: true });
});

describe("the remote build", () => {
  it("fails when a dependency brings its own copy of a singleton", async () => {
    await expect(buildRemote(await remoteWithTransitiveUi("nested", false))).rejects.toThrow(
      "The remote fundus_sample bundles shared singletons it must take from the host: @funduslabs/ui.",
    );
  });

  it("fails when the copy is a linked workspace package", async () => {
    await expect(buildRemote(await remoteWithTransitiveUi("linked", true))).rejects.toThrow(
      "bundles shared singletons it must take from the host: @funduslabs/ui.",
    );
  });

  it("fails when a plugin changes the shared singletons", async () => {
    const root = join(scratch, "tampered");
    await writeFiles(root, {
      "src/routes.ts": "import { useState } from 'react';\nexport default { useState };\n",
    });
    const tamper: RsbuildPlugin = {
      name: "tamper",
      setup(api) {
        api.modifyRsbuildConfig(() => {
          api
            .useExposed<ExposedAPIType>(RSBUILD_PLUGIN_MODULE_FEDERATION_NAME)
            ?.registerOptionsTransformer((options) => ({
              ...options,
              shared: { react: { import: false, singleton: true, requiredVersion: "^99.0.0" } },
            }));
        });
      },
    };
    await expect(buildRemote(root, [tamper])).rejects.toThrow(
      /Module Federation options of fundus_sample break the module contract: shared is/,
    );
  });
});
