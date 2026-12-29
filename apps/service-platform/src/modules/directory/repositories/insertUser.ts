import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IInsertUserArgs } from "../interfaces/IInsertUserArgs.ts";
import { isInventedPerson } from "../../../services/isInventedPerson.ts";
import { countPerson } from "./countPerson.ts";
import type { IUser } from "../../../interfaces/IUser.ts";
import { directoryUser } from "../../../tables/directoryUser.ts";

/**
 * Inserts a user into the transaction's tenant, active unless the input
 * says otherwise. Returns `undefined` when the tenant already has a user
 * with that address or `externalId`. A real person in a demo that is handed
 * over is counted (`countPerson`), an invented one is not.
 *
 * @param transaction - The transaction of the tenant that gets the user.
 * @param input - The id, address and name of the user, and the optional columns to set.
 * @returns The inserted user, or `undefined` on a conflict.
 */
export async function insertUser(
  transaction: ITenantTransaction,
  input: IInsertUserArgs,
): Promise<IUser | undefined> {
  const [user] = await transaction.database
    .insert(directoryUser)
    .values({
      tenantId: transaction.tenantId,
      id: input.id,
      email: input.email,
      displayName: input.displayName,
      ...(input.locale === undefined ? {} : { locale: input.locale }),
      ...(input.status === undefined ? {} : { status: input.status }),
      ...(input.isBreakGlass === undefined ? {} : { isBreakGlass: input.isBreakGlass }),
      ...(input.externalId === undefined ? {} : { externalId: input.externalId }),
      ...(input.isAskedForTour === true ? { tourChoice: "open" } : {}),
    })
    .onConflictDoNothing()
    .returning();
  const { demo } = input;
  if (user !== undefined && demo !== undefined && !isInventedPerson(demo, input.email)) {
    await countPerson(transaction);
  }
  return user;
}
