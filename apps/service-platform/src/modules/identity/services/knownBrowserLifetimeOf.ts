import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import type { ISignInRealm } from "../../../interfaces/ISignInRealm.ts";

/**
 * How long a browser that signs in now is known: `durations.sessionRetention`,
 * for which its sign-in is kept, and in a demo no longer than the demo runs.
 *
 * @param realm - The tenant or the operator partition.
 * @returns The time in milliseconds, `0` once the demo has ended.
 */
export function knownBrowserLifetimeOf(realm: ISignInRealm): number {
  const { sessionRetention } = usePlatformConfig().durations;
  if (realm.kind === "operator" || !realm.tenant.isDemo || realm.tenant.expiresAt === null)
    return sessionRetention;
  return Math.max(0, Math.min(sessionRetention, realm.tenant.expiresAt.getTime() - Date.now()));
}
