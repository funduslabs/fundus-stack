import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { internalError } from "../../../services/internalError.ts";
import type { INewPendingAuthorization } from "../interfaces/INewPendingAuthorization.ts";
import type { IPendingAuthorization } from "../interfaces/IPendingAuthorization.ts";
import { oauthAuthorization } from "../tables/oauthAuthorization.ts";

/**
 * Inserts a pending authorization into the transaction's tenant.
 *
 * @param transaction - The transaction of the tenant the authorization request was made to.
 * @param input - The columns of the new authorization except its tenant.
 * @returns The inserted authorization, or `internal` when no row came back.
 */
export async function insertPendingAuthorization(
  transaction: ITenantTransaction,
  input: INewPendingAuthorization,
): Promise<IResult<IPendingAuthorization, IRequestError>> {
  const [authorization] = await transaction.database
    .insert(oauthAuthorization)
    .values({ tenantId: transaction.tenantId, ...input })
    .returning();
  if (authorization === undefined) return err(internalError("The authorization was not inserted."));
  return ok(authorization);
}
