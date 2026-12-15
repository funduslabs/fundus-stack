import { SHARED_SINGLETONS } from "../constants/SHARED_SINGLETONS.ts";
import type { IDevHostShared } from "../interfaces/IDevHostShared.ts";
import { installedVersion } from "./installedVersion.ts";

/**
 * The shared configuration of the development host: like `app-platform`, it
 * provides every singleton the module installed, in the installed version,
 * so the module takes them from the host and never brings a copy.
 * @param root The project root of the module.
 * @returns The shared configuration by import path.
 */
export function devHostShared(root: string): Record<string, IDevHostShared> {
  const shared: Record<string, IDevHostShared> = {};
  for (const [packageName, requests] of Object.entries(SHARED_SINGLETONS)) {
    const version = installedVersion(root, packageName);
    if (version === undefined) continue;
    for (const request of requests) {
      shared[request] = { singleton: true, strictVersion: true, version, requiredVersion: version };
    }
  }
  return shared;
}
