import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { internalError } from "../../../services/internalError.ts";
import type { IUpdateUserRowArgs } from "../interfaces/IUpdateUserRowArgs.ts";
import type { IUser } from "../../../interfaces/IUser.ts";
import { directoryUser } from "../../../tables/directoryUser.ts";

/**
 * Changes a user of the transaction's tenant, sets `updatedAt` and returns
 * it as stored.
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
