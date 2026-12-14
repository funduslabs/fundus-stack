import { SHARED_SINGLETONS } from "../constants/SHARED_SINGLETONS.ts";
import type { ISharedSingleton } from "../interfaces/ISharedSingleton.ts";
import { installedVersion } from "./installedVersion.ts";

/**
 * The shared configuration of a module: every installed singleton comes from
 * the host, never from a copy in the module (`import: false`). Each
 * `requiredVersion` is `^` the version the module is built against, so the
 * runtime refuses an older host. Singletons the module does not install are
 * left out; the build fails if a copy still ends up in the module.
 * @param root The project root of the module.
 * @returns The shared configuration by import path.
 */
export function moduleShared(root: string): Record<string, ISharedSingleton> {
  const shared: Record<string, ISharedSingleton> = {};
  for (const [packageName, requests] of Object.entries(SHARED_SINGLETONS)) {
    const version = installedVersion(root, packageName);
    if (version === undefined) continue;
    for (const request of requests) {
      shared[request] = {
        import: false,
        singleton: true,
        strictVersion: true,
        requiredVersion: `^${version}`,
      };
    }
  }
  return shared;
}
