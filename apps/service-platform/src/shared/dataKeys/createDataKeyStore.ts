import type { DataKeyStore } from "@fundusstack/secrets";
import { and, eq } from "drizzle-orm";
import { withTenantTransaction } from "../database/withTenantTransaction.ts";
import type { DatabaseContext } from "../database/interfaces/DatabaseContext.ts";
import { dataKey } from "./tables/dataKey.ts";

/**
 * The data keys in the table `data_key`. Every call runs in a transaction
 * of its owner, so row-level security admits only that owner's keys.
 */
export function createDataKeyStore(context: DatabaseContext): DataKeyStore {
  return {
    list: (owner) =>
      withTenantTransaction(context, {
        tenantId: owner,
        work: async ({ database }) => {
          const rows = await database.select().from(dataKey).where(eq(dataKey.tenantId, owner));
          return rows.map(({ tenantId, ...row }) => ({ ...row, owner: tenantId }));
        },
      }),
    insert: ({ owner, ...row }) =>
      withTenantTransaction(context, {
        tenantId: owner,
        work: async ({ database }) => {
          await database
            .insert(dataKey)
            .values({ tenantId: owner, ...row })
            .onConflictDoNothing();
        },
      }),
    replace: ({ owner, version, from, to }) =>
      withTenantTransaction(context, {
        tenantId: owner,
        work: async ({ database }) => {
          await database
            .update(dataKey)
            .set({ wrappedKey: to })
            .where(
              and(eq(dataKey.tenantId, owner), eq(dataKey.version, version), eq(dataKey.wrappedKey, from)),
            );
        },
      }),
    remove: (owner) =>
      withTenantTransaction(context, {
        tenantId: owner,
        work: async ({ database }) => {
          await database.delete(dataKey).where(eq(dataKey.tenantId, owner));
        },
      }),
  };
}
