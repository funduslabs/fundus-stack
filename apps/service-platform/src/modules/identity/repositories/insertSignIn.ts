import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { TenantTransaction } from "../../../interfaces/TenantTransaction.ts";
import { internalError } from "../../../services/internalError.ts";
import type { NewSignIn } from "../interfaces/NewSignIn.ts";
import type { SignIn } from "../interfaces/SignIn.ts";
import { identitySignIn } from "../tables/identitySignIn.ts";

/**
 * Inserts a sign-in into the transaction's tenant or operator partition.
 */
export async function insertSignIn(
  transaction: TenantTransaction,
  input: NewSignIn,
): Promise<IResult<SignIn, IRequestError>> {
  const [signIn] = await transaction.database
    .insert(identitySignIn)
    .values({ ...input, tenantId: transaction.tenantId })
    .returning();
  if (signIn === undefined) return err(internalError("The sign-in was not inserted."));
  return ok(signIn);
}
