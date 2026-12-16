import { useDatabase } from "@fundusstack/testing";
import { superuserUrl } from "../database/superuserUrl.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import { requireTenant } from "../requireTenant.ts";
import type { ProductOfTenant } from "./interfaces/ProductOfTenant.ts";

/** Whether data of a disabled product of the tenant still waits to be deleted. */
export async function hasProductDeletion(world: PlatformWorld, input: ProductOfTenant): Promise<boolean> {
  const tenantId = requireTenant(world, input.tenant).id;
  const rows = await useDatabase(
    superuserUrl(world),
    (sql) => sql`select 1 from platform.registry_product_deletion
      where tenant_id = ${tenantId} and product = ${input.product}`,
  );
  return rows.length > 0;
}
