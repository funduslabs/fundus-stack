import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../interfaces/TenantTransaction.ts";
import { internalError } from "../../../services/internalError.ts";
import type { SignIn } from "../interfaces/SignIn.ts";
import type { UpdateSignInInput } from "../interfaces/UpdateSignInInput.ts";
import { identitySignIn } from "../tables/identitySignIn.ts";

/**
 * Changes a sign-in and returns it as stored.
 */
export async function updateSignIn(
  transaction: TenantTransaction,
  input: UpdateSignInInput,
): Promise<IResult<SignIn, IRequestError>> {
  const [signIn] = await transaction.database
    .update(identitySignIn)
    .set({ ...input.changes, updatedAt: new Date() })
    .where(and(eq(identitySignIn.tenantId, transaction.tenantId), eq(identitySignIn.id, input.signInId)))
    .returning();
  if (signIn === undefined)
    return err(internalError(`Sign-in ${input.signInId} was not found for the update.`));
  return ok(signIn);
}
