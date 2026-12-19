import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import type { IUser } from "../interfaces/IUser.ts";
import type { IUserId } from "../interfaces/IUserId.ts";
import { directoryUser } from "../tables/directoryUser.ts";

/**
 * Finds a user of the transaction's tenant by id.
 */
export async function findUserById(
  transaction: ITenantTransaction,
  input: IUserId,
): Promise<IUser | undefined> {
  const [user] = await transaction.database
    .select()
    .from(directoryUser)
    .where(and(eq(directoryUser.tenantId, transaction.tenantId), eq(directoryUser.id, input.userId)))
    .limit(1);
  return user;
}
