import { existsSync, readFileSync, realpathSync } from "node:fs";
import { dirname, isAbsolute, join } from "node:path";

/**
 * A function that names the npm package a file belongs to: the `name` of the
 * nearest `package.json` above the file's real path, so a workspace package
 * linked into `node_modules` is recognised as well. Manifests without a
 * `name` (such as `dist/esm/package.json`) are skipped, and a resource that
 * is not a file (a `data:` URI of the Module Federation runtime) has none.
 * @returns The lookup, which caches every directory it read.
 */
export function createPackageNameLookup(): (file: string) => string | undefined {
  const byDirectory = new Map<string, string | undefined>();
  const lookup = (directory: string): string | undefined => {
    if (byDirectory.has(directory)) return byDirectory.get(directory);
    const parent = dirname(directory);
    const name = nameIn(directory) ?? (parent === directory ? undefined : lookup(parent));
    byDirectory.set(directory, name);
    return name;
  };
  return (file) => {
    if (!isAbsolute(file)) return undefined;
    return lookup(dirname(existsSync(file) ? realpathSync(file) : file));
  };
}

/** The `name` of the `package.json` in `directory`, if there is one with a name. */
function nameIn(directory: string): string | undefined {
  const manifest = join(directory, "package.json");
  if (!existsSync(manifest)) return undefined;
  const parsed: unknown = JSON.parse(readFileSync(manifest, "utf8"));
  const name = typeof parsed === "object" && parsed !== null ? Reflect.get(parsed, "name") : undefined;
  return typeof name === "string" ? name : undefined;
}
