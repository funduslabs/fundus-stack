import { err, type IError, type IResult, ok } from "@fundusstack/core";
import { SHARED_SINGLETONS } from "@fundusstack/module-sdk/build";

import { installedVersion } from "./installedVersion.ts";
import type { SharedEntry } from "../interfaces/SharedEntry.ts";
import type { SharedSingletonPackage } from "../interfaces/SharedSingletonPackage.ts";

/**
 * Shared configuration of the host: it provides the singletons of the module
 * contract in the exact versions it is built with, and every module requires
 * `^` the versions it was built against. Every singleton must be installed,
 * except those listed in `optional`, so no module fails later for a singleton
 * the host forgot to provide; `invalid_config` otherwise.
 */
export function hostShared(
  root: string,
  optional: readonly SharedSingletonPackage[] = [],
): IResult<Record<string, SharedEntry>, IError<"invalid_config">> {
  const versions = new Map<SharedSingletonPackage, string | undefined>();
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
  const shared: Record<string, SharedEntry> = {};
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
function sharedSingletonPackages(): SharedSingletonPackage[] {
  return Object.keys(SHARED_SINGLETONS) as SharedSingletonPackage[];
}
