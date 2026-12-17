import { and, asc, eq, inArray } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { User } from "../../../interfaces/User.ts";
import type { UserIdsInput } from "../../../interfaces/UserIdsInput.ts";
import { directoryUser } from "../../../tables/directoryUser.ts";

/**
 * The users of the transaction's tenant with these ids, by id.
 */
export async function findUsersByIds(transaction: TenantTransaction, input: UserIdsInput): Promise<User[]> {
  if (input.userIds.length === 0) return [];
  return transaction.database
    .select()
    .from(directoryUser)
    .where(
      and(eq(directoryUser.tenantId, transaction.tenantId), inArray(directoryUser.id, [...input.userIds])),
    )
    .orderBy(asc(directoryUser.id));
}
