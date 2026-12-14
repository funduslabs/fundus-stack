import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

/**
 * The version of `packageName` the project at `root` is built against, found
 * by walking up `node_modules` like Node's resolver.
 * @param root The project root.
 * @param packageName The package.
 * @returns The version, or `undefined` when the project does not have the package installed.
 */
export function installedVersion(root: string, packageName: string): string | undefined {
  const manifest = join(root, "node_modules", packageName, "package.json");
  if (existsSync(manifest)) {
    const parsed: unknown = JSON.parse(readFileSync(manifest, "utf8"));
    const version =
      typeof parsed === "object" && parsed !== null ? Reflect.get(parsed, "version") : undefined;
    if (typeof version !== "string") throw new Error(`${manifest} has no version.`);
    return version;
  }
  const parent = dirname(root);
  return parent === root ? undefined : installedVersion(parent, packageName);
}
