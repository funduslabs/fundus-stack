import { existsSync } from "node:fs";
import { isAbsolute } from "node:path";
import { readFileSync } from "node:fs";
import { parse } from "yaml";

/**
 * A configuration file and every file it names by an absolute path that
 * exists (certificates, keys, master keys): what a container of the
 * service needs at the same paths.
 */
export function filesOfConfig(configFile: string): string[] {
  return [configFile, ...new Set(pathsIn(parse(readFileSync(configFile, "utf8"))))];
}

/** The absolute paths of existing files among the strings of a value. */
function pathsIn(value: unknown): string[] {
  if (typeof value === "string") return isAbsolute(value) && existsSync(value) ? [value] : [];
  if (Array.isArray(value)) return value.flatMap(pathsIn);
  if (typeof value === "object" && value !== null) return Object.values(value).flatMap(pathsIn);
  return [];
}
