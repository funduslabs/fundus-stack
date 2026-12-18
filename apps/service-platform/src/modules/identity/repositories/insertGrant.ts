import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { TenantTransaction } from "../../../interfaces/TenantTransaction.ts";
import { internalError } from "../../../services/internalError.ts";
import type { Grant } from "../interfaces/Grant.ts";
import type { NewGrant } from "../interfaces/NewGrant.ts";
import { oauthGrant } from "../tables/oauthGrant.ts";

/**
 * Inserts a grant into the transaction's tenant.
 */
export async function insertGrant(
  transaction: TenantTransaction,
  input: NewGrant,
): Promise<IResult<Grant, IRequestError>> {
  const [grant] = await transaction.database
    .insert(oauthGrant)
    .values({ tenantId: transaction.tenantId, ...input })
    .returning();
  if (grant === undefined) return err(internalError("The grant was not inserted."));
  return ok(grant);
}
