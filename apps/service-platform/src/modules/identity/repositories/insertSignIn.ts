import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { internalError } from "../../../services/internalError.ts";
import type { INewSignIn } from "../interfaces/INewSignIn.ts";
import type { ISignIn } from "../interfaces/ISignIn.ts";
import { identitySignIn } from "../tables/identitySignIn.ts";

/**
 * Inserts a sign-in into the transaction's tenant or operator partition.
 */
export async function insertSignIn(
  transaction: ITenantTransaction,
  input: INewSignIn,
): Promise<IResult<ISignIn, IRequestError>> {
  const [signIn] = await transaction.database
    .insert(identitySignIn)
    .values({ ...input, tenantId: transaction.tenantId })
    .returning();
  if (signIn === undefined) return err(internalError("The sign-in was not inserted."));
  return ok(signIn);
}
