import { attempt, type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import { LOGO_LIMITS } from "../constants/LOGO_LIMITS.ts";
import type { ILogoConversions } from "../interfaces/ILogoConversions.ts";

/**
 * The queue for the conversions of logos of this replica. One runs at a time,
 * so that several together never exceed its memory, and a tenant has one place
 * in the queue, so that it cannot keep the others out.
 */
export const useLogoConversions: IMemoized<ILogoConversions> = memoize(() => {
  const tenants = new Set<string>();
  let last: Promise<unknown> = Promise.resolve();
  return {
    run: (tenantId, convert) => {
      if (tenants.has(tenantId) || tenants.size >= LOGO_LIMITS.queueLength) return undefined;
      tenants.add(tenantId);
      const conversion = last.then(convert).finally(() => tenants.delete(tenantId));
      last = attempt(() => conversion);
      return conversion;
    },
  };
});
