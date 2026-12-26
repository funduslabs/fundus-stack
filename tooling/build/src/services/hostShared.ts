import { err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { SHARED_SINGLETONS } from "@fundusstack/module-sdk/build";

import { installedVersion } from "./installedVersion.ts";
import type { ISharedEntry } from "../interfaces/ISharedEntry.ts";
import type { ISharedSingletonPackage } from "@fundusstack/module-sdk/build";

/**
 * Shared configuration of the host: it provides the singletons of the module
 * contract in the exact versions it is built with, and every module requires
 * `^` the versions it was built against. Every singleton must be installed,
 * except those listed in `optional`, so no module fails later for a singleton
 * the host forgot to provide; `invalid_config` otherwise.
 *
 * @param root - The directory of the host project, where the installed versions are looked up.
 * @param optional - The singleton packages that need not be installed; they are left out of the result.
 * @returns The shared entries by request name, or `invalid_config` when a required singleton is not installed or a version is unreadable.
 */
export function hostShared(
  root: string,
  optional: readonly ISharedSingletonPackage[] = [],
): IResult<Record<string, ISharedEntry>, IError<"invalid_config">> {
  const versions = new Map<ISharedSingletonPackage, string | undefined>();
  for (const packageName of sharedSingletonPackages()) {
    const version = installedVersion(root, packageName);
    if (!version.isOk) return version;
    versions.set(packageName, version.value);
  }
  const missing = sharedSingletonPackages().filter(
    (packageName) => !optional.includes(packageName) && versions.get(packageName) === undefined,
  );
  if (missing.length > 0) {
    return err({
      code: "invalid_config",
      detail: `The host must provide every shared singleton; not installed: ${missing.join(", ")}.`,
    });
  }
  const shared: Record<string, ISharedEntry> = {};
  for (const packageName of sharedSingletonPackages()) {
    const version = versions.get(packageName);
    if (version === undefined) continue;
    for (const request of SHARED_SINGLETONS[packageName]) {
      shared[request] = { singleton: true, strictVersion: true, version, requiredVersion: version };
    }
  }
  return ok(shared);
}

/** The packages of the singletons of the module contract. */
function sharedSingletonPackages(): ISharedSingletonPackage[] {
  return Object.keys(SHARED_SINGLETONS).filter(isSharedSingletonPackage);
}

/** Whether a key of `SHARED_SINGLETONS` names one of its packages. */
function isSharedSingletonPackage(key: string): key is ISharedSingletonPackage {
  return Object.hasOwn(SHARED_SINGLETONS, key);
}
