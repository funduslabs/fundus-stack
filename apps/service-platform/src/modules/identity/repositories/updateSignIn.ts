import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { internalError } from "../../../services/internalError.ts";
import type { ISignIn } from "../interfaces/ISignIn.ts";
import type { IUpdateSignInArgs } from "../interfaces/IUpdateSignInArgs.ts";
import { identitySignIn } from "../tables/identitySignIn.ts";

/**
 * Changes a sign-in and returns it as stored.
 *
 * @param transaction - The transaction of the tenant or operator partition the sign-in belongs to.
 * @param input - The id of the sign-in and the columns to change; `updatedAt` is set to now.
 * @returns The updated sign-in, or `internal` when it does not exist.
 */
export async function updateSignIn(
  transaction: ITenantTransaction,
  input: IUpdateSignInArgs,
): Promise<IResult<ISignIn, IRequestError>> {
  const [signIn] = await transaction.database
    .update(identitySignIn)
    .set({ ...input.changes, updatedAt: new Date() })
    .where(and(eq(identitySignIn.tenantId, transaction.tenantId), eq(identitySignIn.id, input.signInId)))
    .returning();
  if (signIn === undefined)
    return err(internalError(`Sign-in ${input.signInId} was not found for the update.`));
  return ok(signIn);
}
