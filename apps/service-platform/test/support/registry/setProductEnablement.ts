import { useDatabase, waitUntil } from "@funduslabs/testing";
import { randomBytes } from "node:crypto";
import { applicationUrl } from "../database/applicationUrl.ts";
import { insertOutboxRelationship } from "../database/insertOutboxRelationship.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import type { ProductEnablementInput } from "../interfaces/ProductEnablementInput.ts";
import { requireTenant } from "../requireTenant.ts";
import { hasRelationship } from "../spiceDb/hasRelationship.ts";

/**
 * Enables or disables a product for an organization the way the service
 * stores it: a row of `registry_enabled_product` written as the application
 * role with `app.tenant_id` set, and the outbox message with the relationship
 * `tenant#enabled_<namespace>`, which the dispatcher writes to SpiceDB.
 * Stands in for the operator's operations until they are built; waits until
 * SpiceDB shows the result.
 */
export async function setProductEnablement(
  world: PlatformWorld,
  input: ProductEnablementInput,
): Promise<void> {
  const tenantId = requireTenant(world, input.tenant).id;
  const url = applicationUrl(world);
  const { product, enabled } = input;
  await useDatabase(url, (sql) =>
    sql.begin(async (transaction) => {
      await transaction`select set_config('app.tenant_id', ${tenantId}, true)`;
      if (enabled) {
        await transaction`insert into platform.registry_enabled_product (tenant_id, product) values (${tenantId}, ${product}) on conflict do nothing`;
      } else {
        await transaction`delete from platform.registry_enabled_product where tenant_id = ${tenantId} and product = ${product}`;
      }
    }),
  );
  const relationship = `tenant:${tenantId}#enabled_${product.replaceAll("-", "_")}@product:${product}`;
  await insertOutboxRelationship({
    url,
    tenantId,
    id: `obx_${randomBytes(8).toString("hex")}`,
    relationship,
    operation: enabled ? "touch" : "delete",
  });
  await waitUntil(
    async () =>
      (await hasRelationship(world.environment.spiceDb, relationship)) === enabled ? true : undefined,
    { timeoutMs: 10_000, description: `SpiceDB to ${enabled ? "have" : "lose"} ${relationship}` },
  );
}
