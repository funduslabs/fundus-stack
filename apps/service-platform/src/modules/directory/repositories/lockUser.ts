import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { User } from "../../../interfaces/User.ts";
import type { UserIdInput } from "../../../interfaces/UserIdInput.ts";
import { directoryUser } from "../../../tables/directoryUser.ts";

/**
 * Finds a user of the transaction's tenant and locks it until the
 * transaction ends, so a change compares and writes the same version.
 */
export async function lockUser(
  transaction: TenantTransaction,
  input: UserIdInput,
): Promise<User | undefined> {
  const [user] = await transaction.database
    .select()
    .from(directoryUser)
    .where(and(eq(directoryUser.tenantId, transaction.tenantId), eq(directoryUser.id, input.userId)))
    .limit(1)
    .for("update");
  return user;
}
