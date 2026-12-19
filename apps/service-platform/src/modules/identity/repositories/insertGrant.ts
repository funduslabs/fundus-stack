import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { internalError } from "../../../services/internalError.ts";
import type { IGrant } from "../interfaces/IGrant.ts";
import type { INewGrant } from "../interfaces/INewGrant.ts";
import { oauthGrant } from "../tables/oauthGrant.ts";

/**
 * Inserts a grant into the transaction's tenant.
 */
export async function insertGrant(
  transaction: ITenantTransaction,
  input: INewGrant,
): Promise<IResult<IGrant, IRequestError>> {
  const [grant] = await transaction.database
    .insert(oauthGrant)
    .values({ tenantId: transaction.tenantId, ...input })
    .returning();
  if (grant === undefined) return err(internalError("The grant was not inserted."));
  return ok(grant);
}
