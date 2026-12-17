import { and, eq, inArray } from "drizzle-orm";
import type { TenantTransaction } from "../shared/database/interfaces/TenantTransaction.ts";
import type { UserIdsInput } from "../interfaces/UserIdsInput.ts";
import { directoryUser } from "../tables/directoryUser.ts";

/**
 * The ids among the given ones that are active users of the transaction's tenant.
 */
export async function listActiveUserIds(
  transaction: TenantTransaction,
  input: UserIdsInput,
): Promise<string[]> {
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
