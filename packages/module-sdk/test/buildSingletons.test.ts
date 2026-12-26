// @vitest-environment node
import { mkdir, rm, symlink } from "node:fs/promises";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { buildModule, isolatedScratchOf, sampleModule, writeFiles } from "./buildHelpers.ts";

const SCRATCH = isolatedScratchOf("buildSingletons");

const queryPackage = {
  "package.json": JSON.stringify({
    name: "@tanstack/react-query",
    version: "0.1.0",
    main: "index.js",
    sideEffects: false,
  }),
  "index.js":
    "export function client(label) {\n  return globalThis.document?.createElement('div') ?? label;\n}\n",
};

/**
 * A module whose own dependency `lib` imports `@tanstack/react-query`, which the
 * module does not install itself, so the preset cannot share it.
 */
async function moduleWithTransitiveQuery(name: string, isLinked: boolean, routes: string): Promise<string> {
  const root = await sampleModule(SCRATCH, name, {
    "src/routes.ts": routes,
    "node_modules/lib/package.json": JSON.stringify({
      name: "lib",
      version: "1.0.0",
      main: "index.js",
      sideEffects: false,
    }),
    "node_modules/lib/index.js":
      "export { client } from '@tanstack/react-query';\nexport const version = '1.0.0';\n",
  });
  const nested = join(root, "node_modules/lib/node_modules/@tanstack/react-query");
  if (!isLinked) {
    await writeFiles(nested, queryPackage);
    return root;
  }
  // A workspace package: linked into node_modules, its real path outside of it.
  await writeFiles(join(SCRATCH, `${name}-workspace/packages/query`), queryPackage);
  await mkdir(join(nested, ".."), { recursive: true });
  await symlink(join(SCRATCH, `${name}-workspace/packages/query`), nested, "dir");
  return root;
}

const USES_QUERY = "import { client } from 'lib';\nexport const routes = () => [client('ok')];\n";

afterAll(async () => {
  await rm(SCRATCH, { recursive: true, force: true });
});

describe("a module that bundles a singleton", () => {
  it("fails to build when a dependency brings its own copy", async () => {
    await expect(buildModule(await moduleWithTransitiveQuery("nested", false, USES_QUERY))).rejects.toThrow(
      "The module fundus_x_invoices bundles shared singletons it must take from the host: @tanstack/react-query.",
    );
  });

  it("fails to build when the copy is a linked workspace package", async () => {
    await expect(buildModule(await moduleWithTransitiveQuery("linked", true, USES_QUERY))).rejects.toThrow(
      "bundles shared singletons it must take from the host: @tanstack/react-query.",
    );
  });

  it("builds when tree shaking removes the only import of the copy", async () => {
    const root = await moduleWithTransitiveQuery(
      "tree-shaken",
      false,
      "import { version } from 'lib';\nexport const routes = () => [version];\n",
    );
    await expect(buildModule(root)).resolves.toBeUndefined();
  });
});
