import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { TenantTransaction } from "../../../interfaces/TenantTransaction.ts";
import { internalError } from "../../../services/internalError.ts";
import type { AuthorizationCode } from "../interfaces/AuthorizationCode.ts";
import type { NewAuthorizationCode } from "../interfaces/NewAuthorizationCode.ts";
import { oauthAuthorizationCode } from "../tables/oauthAuthorizationCode.ts";

/**
 * Inserts an authorization code (its hash) into the transaction's tenant.
 */
export async function insertAuthorizationCode(
  transaction: TenantTransaction,
  input: NewAuthorizationCode,
): Promise<IResult<AuthorizationCode, IRequestError>> {
  const [code] = await transaction.database
    .insert(oauthAuthorizationCode)
    .values({ tenantId: transaction.tenantId, ...input })
    .returning();
  if (code === undefined) return err(internalError("The authorization code was not inserted."));
  return ok(code);
}
