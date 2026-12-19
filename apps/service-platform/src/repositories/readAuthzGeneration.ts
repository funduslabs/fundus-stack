import { eq } from "drizzle-orm";
import { tenancyTenant } from "../tables/tenancyTenant.ts";
import { useDatabase } from "../clients/useDatabase.ts";

/**
 * The tenant's `authz_generation`, read right before a relationship write,
 * so that the write's ZedToken is stored with the generation it includes.
 *
 * @param tenantId - The tenant of the write.
 * @returns The generation, `0` for a tenant that is gone.
 */
export async function readAuthzGeneration(tenantId: string): Promise<number> {
  const [row] = await useDatabase()
    .select({ authzGeneration: tenancyTenant.authzGeneration })
    .from(tenancyTenant)
    .where(eq(tenancyTenant.id, tenantId));
  return row?.authzGeneration ?? 0;
}
