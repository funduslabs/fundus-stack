import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { UpdateUserRowInput } from "../interfaces/UpdateUserRowInput.ts";
import type { User } from "../../../interfaces/User.ts";
import { directoryUser } from "../../../tables/directoryUser.ts";

/**
 * Changes a user of the transaction's tenant, sets `updatedAt` and returns
 * it as stored.
 */
export async function updateUserRow(
  transaction: TenantTransaction,
  input: UpdateUserRowInput,
): Promise<User> {
  const [user] = await transaction.database
    .update(directoryUser)
    .set({ ...input.changes, updatedAt: new Date() })
    .where(and(eq(directoryUser.tenantId, transaction.tenantId), eq(directoryUser.id, input.userId)))
    .returning();
  if (user === undefined) throw new Error(`User ${input.userId} was not found for the update.`);
  return user;
}
