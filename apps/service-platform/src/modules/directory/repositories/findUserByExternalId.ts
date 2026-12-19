import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IExternalId } from "../interfaces/IExternalId.ts";
import type { IUser } from "../../../interfaces/IUser.ts";
import { directoryUser } from "../../../tables/directoryUser.ts";

/**
 * Finds the user of the transaction's tenant with an external id.
 *
 * @param transaction - The transaction whose tenant is searched.
 * @param input - The id the user has in an outside system, such as a SCIM client.
 * @returns The user, or `undefined` when none has that external id.
 */
export async function findUserByExternalId(
  transaction: ITenantTransaction,
  input: IExternalId,
): Promise<IUser | undefined> {
  const [user] = await transaction.database
    .select()
    .from(directoryUser)
    .where(
      and(eq(directoryUser.tenantId, transaction.tenantId), eq(directoryUser.externalId, input.externalId)),
    )
    .limit(1);
  return user;
}
