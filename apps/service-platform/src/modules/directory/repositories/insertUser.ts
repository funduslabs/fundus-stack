import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { InsertUserInput } from "../interfaces/InsertUserInput.ts";
import type { User } from "../../../interfaces/User.ts";
import { directoryUser } from "../../../tables/directoryUser.ts";

/**
 * Inserts a user into the transaction's tenant, active unless the input
 * says otherwise. Returns `undefined` when the tenant already has a user
 * with that address or `externalId`.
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
      ...(input.locale === undefined ? {} : { locale: input.locale }),
      ...(input.status === undefined ? {} : { status: input.status }),
      ...(input.breakGlass === undefined ? {} : { breakGlass: input.breakGlass }),
      ...(input.externalId === undefined ? {} : { externalId: input.externalId }),
    })
    .onConflictDoNothing()
    .returning();
  return user;
}
