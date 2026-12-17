import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { ExternalIdInput } from "../interfaces/ExternalIdInput.ts";
import type { User } from "../../../interfaces/User.ts";
import { directoryUser } from "../../../tables/directoryUser.ts";

/**
 * Finds the user of the transaction's tenant with an external id.
 */
export async function findUserByExternalId(
  transaction: TenantTransaction,
  input: ExternalIdInput,
): Promise<User | undefined> {
  const [user] = await transaction.database
    .select()
    .from(directoryUser)
    .where(
      and(eq(directoryUser.tenantId, transaction.tenantId), eq(directoryUser.externalId, input.externalId)),
    )
    .limit(1);
  return user;
}
