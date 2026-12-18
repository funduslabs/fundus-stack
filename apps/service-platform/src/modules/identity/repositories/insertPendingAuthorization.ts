import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { TenantTransaction } from "../../../interfaces/TenantTransaction.ts";
import { internalError } from "../../../services/internalError.ts";
import type { NewPendingAuthorization } from "../interfaces/NewPendingAuthorization.ts";
import type { PendingAuthorization } from "../interfaces/PendingAuthorization.ts";
import { oauthAuthorization } from "../tables/oauthAuthorization.ts";

/**
 * Inserts a pending authorization into the transaction's tenant.
 */
export async function insertPendingAuthorization(
  transaction: TenantTransaction,
  input: NewPendingAuthorization,
): Promise<IResult<PendingAuthorization, IRequestError>> {
  const [authorization] = await transaction.database
    .insert(oauthAuthorization)
    .values({ tenantId: transaction.tenantId, ...input })
    .returning();
  if (authorization === undefined) return err(internalError("The authorization was not inserted."));
  return ok(authorization);
}
