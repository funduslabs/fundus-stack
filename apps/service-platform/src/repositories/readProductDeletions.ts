import { sql } from "drizzle-orm";
import { PRODUCT_DELETION_SETTING } from "../constants/PRODUCT_DELETION_SETTING.ts";
import type { IPlatformTransaction } from "../interfaces/IPlatformTransaction.ts";
import type { ITenantProductDeletion } from "../interfaces/ITenantProductDeletion.ts";
import { registryProductDeletion } from "../tables/registryProductDeletion.ts";

/**
 * Reads the disabled products of every tenant whose data waits to be deleted
 * in an open transaction of a deletion worker. `app.product_deletion`, on for
 * this statement, makes the row-level security of `registry_product_deletion`
 * admit the rows of every tenant, for reading only.
 *
 * @param database - The open transaction.
 * @returns The pending deletions of all tenants, each with its tenant.
 */
export async function readProductDeletions(
  database: IPlatformTransaction,
): Promise<ITenantProductDeletion[]> {
  await database.execute(sql`select set_config(${PRODUCT_DELETION_SETTING}, 'on', true)`);
  const deletions = await database.select().from(registryProductDeletion);
  await database.execute(sql`select set_config(${PRODUCT_DELETION_SETTING}, 'off', true)`);
  return deletions;
}
