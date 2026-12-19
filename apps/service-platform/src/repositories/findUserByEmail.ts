import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import type { IEmail } from "../interfaces/IEmail.ts";
import type { IUser } from "../interfaces/IUser.ts";
import { directoryUser } from "../tables/directoryUser.ts";

/**
 * Finds a user of the transaction's tenant by mail address.
 *
 * @param transaction - The tenant transaction the directory is read in.
 * @param input - The mail address, compared as stored.
 * @returns The user, or `undefined` when the tenant has none with that address.
 */
export async function findUserByEmail(
  transaction: ITenantTransaction,
  input: IEmail,
): Promise<IUser | undefined> {
  const [user] = await transaction.database
    .select()
    .from(directoryUser)
    .where(and(eq(directoryUser.tenantId, transaction.tenantId), eq(directoryUser.email, input.email)))
    .limit(1);
  return user;
}
