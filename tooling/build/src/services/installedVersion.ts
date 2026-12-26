import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";

/**
 * Finds the version of `packageName` the project at `root` is built against,
 * by walking up `node_modules` like Node's resolver. `undefined` when the
 * project does not have it installed; `invalid_config` when its manifest has
 * no version.
 *
 * @param root - The directory of the project, where the walk up `node_modules` starts.
 * @param packageName - The npm name of the package, e.g. `react`.
 * @returns The installed version, `undefined` when the package is not installed, or `invalid_config` when its manifest names no version.
 */
export function installedVersion(
  root: string,
  packageName: string,
): IResult<string | undefined, IError<"invalid_config">> {
  let directory = root;
  for (;;) {
    const manifest = join(directory, "node_modules", packageName, "package.json");
    if (existsSync(manifest)) return versionIn(manifest);
    const parent = dirname(directory);
    if (parent === directory) return ok(undefined);
    directory = parent;
  }
}

/** The version a package manifest names; `invalid_config` when it names none. */
function versionIn(manifest: string): IResult<string, IError<"invalid_config">> {
  const parsed: unknown = JSON.parse(readFileSync(manifest, "utf8"));
  const version = typeof parsed === "object" && parsed !== null ? Reflect.get(parsed, "version") : undefined;
  if (typeof version !== "string")
    return err({ code: "invalid_config", detail: `${manifest} has no version.` });
  return ok(version);
}
