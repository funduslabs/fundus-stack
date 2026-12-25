import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { directoryUser } from "../../../tables/directoryUser.ts";
import type { ISaveTourChoiceArgs } from "../interfaces/ISaveTourChoiceArgs.ts";

/**
 * Stores what a user of the transaction's tenant answered. `updatedAt` stays:
 * the answer is no part of the `users` resource.
 *
 * @param transaction - The transaction of the user's tenant.
 * @param input - The id of the user and the answer.
 */
export async function saveTourChoice(
  transaction: ITenantTransaction,
  input: ISaveTourChoiceArgs,
): Promise<void> {
  await transaction.database
    .update(directoryUser)
    .set({ tourChoice: input.choice })
    .where(and(eq(directoryUser.tenantId, transaction.tenantId), eq(directoryUser.id, input.userId)));
}
