import type { TenantTransaction } from "../../../shared/database/index.ts";
import type { InsertUserInput } from "../interfaces/InsertUserInput.ts";
import type { User } from "../interfaces/User.ts";
import { directoryUser } from "../tables/directoryUser.ts";

/**
 * Inserts an active user into the transaction's tenant. Returns `undefined`
 * when the tenant already has a user with that address.
 */
export async function insertUser(
  transaction: TenantTransaction,
  input: InsertUserInput,
): Promise<User | undefined> {
  const [user] = await transaction.database
    .insert(directoryUser)
    .values({
      tenantId: transaction.tenantId,
      id: input.id,
      email: input.email,
      displayName: input.displayName,
    })
    .onConflictDoNothing()
    .returning();
  return user;
}
