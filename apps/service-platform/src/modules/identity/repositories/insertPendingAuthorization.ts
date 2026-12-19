import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { internalError } from "../../../services/internalError.ts";
import type { INewPendingAuthorization } from "../interfaces/INewPendingAuthorization.ts";
import type { IPendingAuthorization } from "../interfaces/IPendingAuthorization.ts";
import { oauthAuthorization } from "../tables/oauthAuthorization.ts";

/**
 * Inserts a pending authorization into the transaction's tenant.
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
