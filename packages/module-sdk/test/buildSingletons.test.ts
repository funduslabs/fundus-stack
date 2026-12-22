// @vitest-environment node
import { mkdir, rm, symlink } from "node:fs/promises";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { buildModule, isolatedScratchOf, sampleModule, writeFiles } from "./buildHelpers.ts";

const SCRATCH = isolatedScratchOf("buildSingletons");

const uiPackage = {
  "package.json": JSON.stringify({
    name: "@fundusstack/ui",
    version: "0.1.0",
    main: "index.js",
    sideEffects: false,
  }),
  "index.js":
    "export function button(label) {\n  return globalThis.document?.createElement('button') ?? label;\n}\n",
};

/**
 * A module whose own dependency `lib` imports `@fundusstack/ui`, which the
 * module does not install itself, so the preset cannot share it.
 */
async function moduleWithTransitiveUi(name: string, isLinked: boolean, routes: string): Promise<string> {
  const root = await sampleModule(SCRATCH, name, {
    "src/routes.ts": routes,
    "node_modules/lib/package.json": JSON.stringify({
      name: "lib",
      version: "1.0.0",
      main: "index.js",
      sideEffects: false,
    }),
    "node_modules/lib/index.js":
      "export { button } from '@fundusstack/ui';\nexport const version = '1.0.0';\n",
  });
  const nested = join(root, "node_modules/lib/node_modules/@fundusstack/ui");
  if (!isLinked) {
    await writeFiles(nested, uiPackage);
    return root;
  }
  // A workspace package: linked into node_modules, its real path outside of it.
  await writeFiles(join(SCRATCH, `${name}-workspace/packages/ui`), uiPackage);
  await mkdir(join(nested, ".."), { recursive: true });
  await symlink(join(SCRATCH, `${name}-workspace/packages/ui`), nested, "dir");
  return root;
}

const USES_UI = "import { button } from 'lib';\nexport const routes = () => [button('ok')];\n";

afterAll(async () => {
  await rm(SCRATCH, { recursive: true, force: true });
});

describe("a module that bundles a singleton", () => {
  it("fails to build when a dependency brings its own copy", async () => {
    await expect(buildModule(await moduleWithTransitiveUi("nested", false, USES_UI))).rejects.toThrow(
      "The module fundus_x_invoices bundles shared singletons it must take from the host: @fundusstack/ui.",
    );
  });

  it("fails to build when the copy is a linked workspace package", async () => {
    await expect(buildModule(await moduleWithTransitiveUi("linked", true, USES_UI))).rejects.toThrow(
      "bundles shared singletons it must take from the host: @fundusstack/ui.",
    );
  });

  it("builds when tree shaking removes the only import of the copy", async () => {
    const root = await moduleWithTransitiveUi(
      "tree-shaken",
      false,
      "import { version } from 'lib';\nexport const routes = () => [version];\n",
    );
    await expect(buildModule(root)).resolves.toBeUndefined();
  });
});
