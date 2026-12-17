import { useDatabase, waitUntil } from "@fundusstack/testing";
import { superuserUrl } from "../database/superuserUrl.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";

/**
 * The certificate of a tenant's authority as stored, once the platform
 * created it.
 *
 * @param world - The scenario.
 * @param tenantId - The tenant.
 * @returns The PEM.
 */
export async function tenantAuthorityOf(world: PlatformWorld, tenantId: string): Promise<string> {
  return waitUntil(
    () =>
      useDatabase(superuserUrl(world), async (sql) => {
        const rows = await sql<{ certificate: string }[]>`
          select certificate from platform.trust_tenant_authority where tenant_id = ${tenantId}`;
        return rows[0]?.certificate;
      }),
    { timeoutMs: 15_000, description: `the authority of tenant ${tenantId}` },
  );
}
