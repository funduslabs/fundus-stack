import { mkdir, readdir, readFile, rm, symlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { defineModuleConfig, type IDefineModuleConfigArgs } from "@fundusstack/module-sdk/build";
import { createRsbuild, type RsbuildConfig } from "@rsbuild/core";

/**
 * The folder of the sample modules of one test file, below this package's
 * node_modules, so the builds resolve its dependencies.
 * @param name The name of the test file.
 * @returns The folder.
 */
export function scratchOf(name: string): string {
  return fileURLToPath(new URL(`../node_modules/.cache/fundus-module-sdk-build/${name}/`, import.meta.url));
}

/**
 * The same below the node_modules of the repository, for modules that must
 * not find the packages this package installs, `@tanstack/react-query` among them.
 * @param name The name of the test file.
 * @returns The folder.
 */
export function isolatedScratchOf(name: string): string {
  return fileURLToPath(
    new URL(`../../../node_modules/.cache/fundus-module-sdk-build/${name}/`, import.meta.url),
  );
}

/** This package, installed into every sample module. */
const MODULE_SDK = fileURLToPath(new URL("../", import.meta.url));

/** The module configuration of a sample module, without a platform range. */
const SAMPLE_MODULE = [
  'import { defineModule, definePlugin, platformRoutes } from "@fundusstack/module-sdk";',
  'export default defineModule({ slug: "x-invoices", version: "1.0.0", plugins: [',
  '  definePlugin(platformRoutes, { load: () => import("./routes.ts").then((file) => file.routes) }),',
  "] });",
  "",
].join("\n");

/** Writes `files` below `root`. */
export async function writeFiles(root: string, files: Record<string, string>): Promise<void> {
  for (const [path, content] of Object.entries(files)) {
    await mkdir(join(root, path, ".."), { recursive: true });
    await writeFile(join(root, path), content);
  }
}

/** A sample module in `<scratch>/<name>` with the module SDK installed and `files` besides its configuration. */
export async function sampleModule(
  scratch: string,
  name: string,
  files: Record<string, string> = {},
): Promise<string> {
  const root = join(scratch, name);
  await rm(root, { recursive: true, force: true });
  await writeFiles(root, {
    "package.json": JSON.stringify({ name: `sample-${name}`, private: true }),
    "src/module.ts": SAMPLE_MODULE,
    "src/routes.ts": "export const routes = () => [];\n",
    ...files,
  });
  await mkdir(join(root, "node_modules/@fundusstack"), { recursive: true });
  await symlink(MODULE_SDK, join(root, "node_modules/@fundusstack/module-sdk"), "dir");
  return root;
}

/** The Rsbuild instance of the module at `root`, built in production mode into `root/dist`. */
export function createModuleRsbuild(
  root: string,
  config: RsbuildConfig = {},
  args: Partial<IDefineModuleConfigArgs> = {},
): ReturnType<typeof createRsbuild> {
  return createRsbuild({
    cwd: root,
    rsbuildConfig: defineModuleConfig(
      { slug: "x-invoices", module: "./src/module.ts", ...args },
      {
        root,
        mode: "production",
        logLevel: "warn",
        ...config,
        output: { distPath: { root: join(root, "dist") }, ...config.output },
      },
    ),
  });
}

/** Builds the module at `root` into `root/dist`. */
export async function buildModule(root: string, config: RsbuildConfig = {}): Promise<void> {
  const rsbuild = await createModuleRsbuild(root, config);
  await rsbuild.build();
}

/** The emitted files of a build, relative to `dist`. */
export async function emittedFiles(root: string): Promise<string[]> {
  const entries = await readdir(join(root, "dist"), { recursive: true, withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name).slice(join(root, "dist").length + 1))
    .toSorted();
}

/** The parsed `mf-manifest.json` of a build. */
export async function manifestOf(root: string): Promise<Record<string, unknown>> {
  return JSON.parse(await readFile(join(root, "dist/mf-manifest.json"), "utf8"));
}
