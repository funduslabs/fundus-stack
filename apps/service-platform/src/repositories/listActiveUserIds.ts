import { and, eq, inArray } from "drizzle-orm";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import type { IUserIds } from "../interfaces/IUserIds.ts";
import { directoryUser } from "../tables/directoryUser.ts";

/**
 * The ids among the given ones that are active users of the transaction's tenant.
 *
 * @param transaction - The tenant transaction the directory is read in.
 * @param input - The user ids to check; none queries nothing.
 * @returns The ids of the active users among them, in no particular order.
 */
export async function listActiveUserIds(transaction: ITenantTransaction, input: IUserIds): Promise<string[]> {
  if (input.userIds.length === 0) return [];
  const rows = await transaction.database
    .select({ id: directoryUser.id })
    .from(directoryUser)
    .where(
      and(
        eq(directoryUser.tenantId, transaction.tenantId),
        inArray(directoryUser.id, [...input.userIds]),
        eq(directoryUser.status, "active"),
      ),
    );
  return rows.map((row) => row.id);
}
