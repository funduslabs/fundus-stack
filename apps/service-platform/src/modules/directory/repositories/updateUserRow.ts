import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { internalError } from "../../../services/internalError.ts";
import type { IUpdateUserRowArgs } from "../interfaces/IUpdateUserRowArgs.ts";
import type { IUser } from "../../../interfaces/IUser.ts";
import { directoryUser } from "../../../tables/directoryUser.ts";

/**
 * Changes a user of the transaction's tenant, sets `updatedAt` and returns
 * it as stored.
 *
 * @param transaction - The transaction of the user's tenant.
 * @param input - The id of the user and the columns to change.
 * @returns The updated user, or an internal error when it does not exist.
 */
export async function updateUserRow(
  transaction: ITenantTransaction,
  input: IUpdateUserRowArgs,
): Promise<IResult<IUser, IRequestError>> {
  const [user] = await transaction.database
    .update(directoryUser)
    .set({ ...input.changes, updatedAt: new Date() })
    .where(and(eq(directoryUser.tenantId, transaction.tenantId), eq(directoryUser.id, input.userId)))
    .returning();
  if (user === undefined) return err(internalError(`User ${input.userId} was not found for the update.`));
  return ok(user);
}
