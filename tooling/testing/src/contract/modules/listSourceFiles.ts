import { readdirSync } from "node:fs";
import { join } from "node:path";

/** Extensions of source files. */
const SOURCE_PATTERN = /\.(?:ts|tsx|js|mjs|sql)$/u;

/**
 * Every source file below a folder, as absolute paths.
 */
export function listSourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true, recursive: true })
    .filter((entry) => entry.isFile() && SOURCE_PATTERN.test(entry.name))
    .map((entry) => join(entry.parentPath, entry.name));
}
