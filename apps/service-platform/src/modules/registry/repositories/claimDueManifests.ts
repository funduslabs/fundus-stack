import { sql } from "drizzle-orm";
import { withManifestWorkerTransaction } from "../../../repositories/withManifestWorkerTransaction.ts";
import { activeTenantCondition } from "../../../repositories/activeTenantCondition.ts";
import type { IClaimDueManifestsArgs } from "../interfaces/IClaimDueManifestsArgs.ts";
import type { IClaimedManifest } from "../interfaces/IClaimedManifest.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * Claims customer services of every active tenant whose manifest is due,
 * for this replica's manifest worker: never read (`manifest_checked_at` is
 * null, as after registration or a change of URL or authority) or read
 * longer than `durations.manifestRefresh` ago, and not held by another
 * replica (`FOR UPDATE SKIP LOCKED`, then a lease of twice
 * `durations.manifestTimeout`), longest due first. The services of a
 * tenant that is suspended wait until it is active again. A replica that
 * dies leaves its services to the others once the lease ends.
 *
 * @param input - The most services to claim in this round.
 * @returns The claimed services with the URL and authority they had.
 */
export async function claimDueManifests(input: IClaimDueManifestsArgs): Promise<IClaimedManifest[]> {
  const { manifestRefresh, manifestTimeout } = usePlatformConfig().durations;
  return withManifestWorkerTransaction(async (database) => {
    const rows = await database.execute<IClaimedManifest & Record<string, unknown>>(sql`
      update platform.registry_customer_service
      set manifest_locked_until = now() + ${manifestTimeout * 2} * interval '1 millisecond'
      where (tenant_id, id) in (
        select tenant_id, id from platform.registry_customer_service
        where (manifest_checked_at is null
            or manifest_checked_at <= now() - ${manifestRefresh} * interval '1 millisecond')
          and (manifest_locked_until is null or manifest_locked_until < now())
          and ${activeTenantCondition("registry_customer_service.tenant_id")}
        order by manifest_checked_at nulls first
        limit ${input.limit}
        for update skip locked
      )
      returning tenant_id as "tenantId", id, slug, url, certificate_authority as "certificateAuthority"`);
    return [...rows];
  });
}
