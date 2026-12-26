import type { IDataKeyStore, IReplaceArgs } from "@fundusstack/server-sdk/secrets";
import { and, eq } from "drizzle-orm";
import { withTenantTransaction } from "./withTenantTransaction.ts";
import type { IDatabaseContext } from "../interfaces/IDatabaseContext.ts";
import { dataKey } from "../tables/dataKey.ts";

/**
 * The data keys in the table `data_key`. Every call runs in a transaction
 * of its owner, so row-level security admits only that owner's keys.
 *
 * @param context - The span the tenant transactions of the store run in.
 * @returns The store that lists, inserts, replaces and removes an owner's wrapped keys.
 */
export function createDataKeyStore(context: IDatabaseContext): IDataKeyStore {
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
    replace: (input) => replaceDataKey(context, input),
    remove: (owner) =>
      withTenantTransaction(context, {
        tenantId: owner,
        work: async ({ database }) => {
          await database.delete(dataKey).where(eq(dataKey.tenantId, owner));
        },
      }),
  };
}

/** Replaces a wrapped key of its owner, only while the row still holds `from`. */
function replaceDataKey(context: IDatabaseContext, input: IReplaceArgs): Promise<void> {
  const { owner, version, from, to } = input;
  return withTenantTransaction(context, {
    tenantId: owner,
    work: async ({ database }) => {
      await database
        .update(dataKey)
        .set({ wrappedKey: to })
        .where(and(eq(dataKey.tenantId, owner), eq(dataKey.version, version), eq(dataKey.wrappedKey, from)));
    },
  });
}
