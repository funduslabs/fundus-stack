import { and, eq, inArray, isNull } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { UserIdsInput } from "../../../interfaces/UserIdsInput.ts";
import { directoryUser } from "../../../tables/directoryUser.ts";

/**
 * Of the given ids, those of existing users of the transaction's tenant,
 * active or not; deleted (pseudonymised) users are left out.
 */
export async function findUserIds(transaction: TenantTransaction, input: UserIdsInput): Promise<string[]> {
  if (input.userIds.length === 0) return [];
  const rows = await transaction.database
    .select({ id: directoryUser.id })
    .from(directoryUser)
    .where(
      and(
        eq(directoryUser.tenantId, transaction.tenantId),
        inArray(directoryUser.id, [...input.userIds]),
        isNull(directoryUser.deletedAt),
      ),
    );
  return rows.map((row) => row.id);
}
