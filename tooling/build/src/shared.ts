import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { type ISharedSingletonPackage, SHARED_SINGLETONS } from "@fundusstack/module-sdk/build";

/** A package shared as a strict singleton, the list of `@fundusstack/module-sdk/build`. */
export type SharedSingletonPackage = ISharedSingletonPackage;

const SHARED_SINGLETON_PACKAGES = Object.keys(SHARED_SINGLETONS) as SharedSingletonPackage[];

interface SharedEntry {
  singleton: true;
  strictVersion: true;
  version: string;
  requiredVersion: string;
}

/**
 * Finds the version of `packageName` the project at `root` is built against,
 * by walking up `node_modules` like Node's resolver. `undefined` when the
 * project does not have it installed.
 */
export function installedVersion(root: string, packageName: string): string | undefined {
  let directory = root;
  for (;;) {
    const manifest = join(directory, "node_modules", packageName, "package.json");
    if (existsSync(manifest)) {
      const { version } = JSON.parse(readFileSync(manifest, "utf8")) as { version?: unknown };
      if (typeof version !== "string") {
        throw new Error(`${manifest} has no version.`);
      }
      return version;
    }
    const parent = dirname(directory);
    if (parent === directory) return undefined;
    directory = parent;
  }
}

/**
 * Shared configuration of the host: it provides the singletons of the module
 * contract in the exact versions it is built with, and every module requires
 * `^` the versions it was built against. Every singleton must be installed,
 * except those listed in `optional`, so no module fails later for a singleton
 * the host forgot to provide.
 */
export function hostShared(
  root: string,
  optional: readonly SharedSingletonPackage[] = [],
): Record<string, SharedEntry> {
  const missing = SHARED_SINGLETON_PACKAGES.filter(
    (packageName) => !optional.includes(packageName) && installedVersion(root, packageName) === undefined,
  );
  if (missing.length > 0) {
    throw new Error(`The host must provide every shared singleton; not installed: ${missing.join(", ")}.`);
  }
  const shared: Record<string, SharedEntry> = {};
  for (const packageName of SHARED_SINGLETON_PACKAGES) {
    const version = installedVersion(root, packageName);
    if (version === undefined) continue;
    for (const request of SHARED_SINGLETONS[packageName]) {
      shared[request] = { singleton: true, strictVersion: true, version, requiredVersion: version };
    }
  }
  return shared;
}
