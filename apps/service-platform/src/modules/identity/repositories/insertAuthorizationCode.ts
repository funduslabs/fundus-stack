import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { internalError } from "../../../services/internalError.ts";
import type { IAuthorizationCode } from "../interfaces/IAuthorizationCode.ts";
import type { INewAuthorizationCode } from "../interfaces/INewAuthorizationCode.ts";
import { oauthAuthorizationCode } from "../tables/oauthAuthorizationCode.ts";

/**
 * Inserts an authorization code (its hash) into the transaction's tenant.
 *
 * @param transaction - The transaction of the tenant that issues the code.
 * @param input - The columns of the new code except its tenant.
 * @returns The inserted code, or `internal` when no row came back.
 */
export async function insertAuthorizationCode(
  transaction: ITenantTransaction,
  input: INewAuthorizationCode,
): Promise<IResult<IAuthorizationCode, IRequestError>> {
  const [code] = await transaction.database
    .insert(oauthAuthorizationCode)
    .values({ tenantId: transaction.tenantId, ...input })
    .returning();
  if (code === undefined) return err(internalError("The authorization code was not inserted."));
  return ok(code);
}
