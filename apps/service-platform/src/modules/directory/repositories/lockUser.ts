import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IUser } from "../../../interfaces/IUser.ts";
import type { IUserId } from "../../../interfaces/IUserId.ts";
import { directoryUser } from "../../../tables/directoryUser.ts";

/**
 * Finds a user of the transaction's tenant and locks it until the
 * transaction ends, so a change compares and writes the same version.
 */
export async function lockUser(transaction: ITenantTransaction, input: IUserId): Promise<IUser | undefined> {
  const [user] = await transaction.database
    .select()
    .from(directoryUser)
    .where(and(eq(directoryUser.tenantId, transaction.tenantId), eq(directoryUser.id, input.userId)))
    .limit(1)
    .for("update");
  return user;
}
