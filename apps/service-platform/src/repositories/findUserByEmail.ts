import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../shared/database/interfaces/TenantTransaction.ts";
import type { EmailInput } from "../interfaces/EmailInput.ts";
import type { User } from "../interfaces/User.ts";
import { directoryUser } from "../tables/directoryUser.ts";

/**
 * Finds a user of the transaction's tenant by mail address.
 */
export async function findUserByEmail(
  transaction: TenantTransaction,
  input: EmailInput,
): Promise<User | undefined> {
  const [user] = await transaction.database
    .select()
    .from(directoryUser)
    .where(and(eq(directoryUser.tenantId, transaction.tenantId), eq(directoryUser.email, input.email)))
    .limit(1);
  return user;
}
