import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { internalError } from "../../../services/internalError.ts";
import type { INewSignIn } from "../interfaces/INewSignIn.ts";
import type { ISignIn } from "../interfaces/ISignIn.ts";
import { identitySignIn } from "../tables/identitySignIn.ts";

/**
 * Inserts a sign-in into the transaction's tenant or operator partition.
 *
 * @param transaction - The transaction of the tenant or operator partition the user signs in to.
 * @param input - The columns of the new sign-in except its tenant.
 * @returns The inserted sign-in, or `internal` when no row came back.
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
