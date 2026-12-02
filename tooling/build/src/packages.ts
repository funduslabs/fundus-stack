import { existsSync, readFileSync, realpathSync } from "node:fs";
import { dirname, join } from "node:path";

/**
 * Returns a function that names the npm package a file belongs to: the
 * `name` of the nearest `package.json` above the file's real path, so a
 * workspace package linked into `node_modules` is recognised as well.
 * Manifests without a `name` (such as `dist/esm/package.json`) are skipped.
 */
export function createPackageNameLookup(): (file: string) => string | undefined {
  const byDirectory = new Map<string, string | undefined>();

  const lookup = (directory: string): string | undefined => {
    if (byDirectory.has(directory)) return byDirectory.get(directory);
    const manifest = join(directory, "package.json");
    let name: string | undefined;
    if (existsSync(manifest)) {
      const parsed = JSON.parse(readFileSync(manifest, "utf8")) as { name?: unknown };
      if (typeof parsed.name === "string") name = parsed.name;
    }
    const parent = dirname(directory);
    if (name === undefined && parent !== directory) name = lookup(parent);
    byDirectory.set(directory, name);
    return name;
  };

  return (file) => {
    let real: string;
    try {
      real = realpathSync(file);
    } catch {
      real = file;
    }
    return lookup(dirname(real));
  };
}
