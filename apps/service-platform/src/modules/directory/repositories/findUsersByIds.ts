import { and, asc, eq, inArray } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IUser } from "../../../interfaces/IUser.ts";
import type { IUserIds } from "../../../interfaces/IUserIds.ts";
import { directoryUser } from "../../../tables/directoryUser.ts";

/**
 * The users of the transaction's tenant with these ids, by id.
 */
export async function findUsersByIds(transaction: ITenantTransaction, input: IUserIds): Promise<IUser[]> {
  if (input.userIds.length === 0) return [];
  return transaction.database
    .select()
    .from(directoryUser)
    .where(
      and(eq(directoryUser.tenantId, transaction.tenantId), inArray(directoryUser.id, [...input.userIds])),
    )
    .orderBy(asc(directoryUser.id));
}
