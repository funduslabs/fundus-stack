import { usePlatformConfig } from "../clients/usePlatformConfig.ts";
import type { IEndedDemo } from "../interfaces/IEndedDemo.ts";
import type { ITenant } from "../interfaces/ITenant.ts";

/**
 * What the gateway shows at the address of a demo that has ended: one that is
 * marked for deletion or being deleted. A demo that is only suspended has not
 * ended, and a tenant that is no demo never gets it, whatever its status.
 *
 * @param tenant - The tenant of the address.
 * @returns What its page shows, or `undefined` for every other tenant.
 */
export function endedDemoOf(tenant: ITenant): IEndedDemo | undefined {
  if (!tenant.isDemo) return undefined;
  if (tenant.status !== "deletion_due" && tenant.status !== "being_deleted") return undefined;
  const { contactUrl } = usePlatformConfig().demos;
  const keptUntil = keptUntilOf(tenant);
  return {
    locale: tenant.defaultLocale,
    ...(keptUntil === undefined ? {} : { keptUntil }),
    ...(contactUrl === undefined ? {} : { contactUrl }),
  };
}

/** The day until which the data is kept, while that is in the future and the final deletion has not started. */
function keptUntilOf(tenant: ITenant): string | undefined {
  const { keptAfterEnd } = usePlatformConfig().demos;
  if (keptAfterEnd === undefined || tenant.markedForDeletionAt === null) return undefined;
  if (tenant.status === "being_deleted") return undefined;
  const keptUntil = new Date(tenant.markedForDeletionAt.getTime() + keptAfterEnd);
  return keptUntil.getTime() > Date.now() ? keptUntil.toISOString().slice(0, 10) : undefined;
}
