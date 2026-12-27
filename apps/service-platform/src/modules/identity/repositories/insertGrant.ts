import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { internalError } from "../../../services/internalError.ts";
import type { IGrant } from "../interfaces/IGrant.ts";
import type { INewGrant } from "../interfaces/INewGrant.ts";
import { oauthGrant } from "../tables/oauthGrant.ts";

/**
 * Inserts a grant into the transaction's tenant.
 *
 * @param transaction - The transaction of the tenant that issues the grant.
 * @param input - The columns of the new grant except its tenant.
 * @returns The inserted grant, or `internal` when no row came back.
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
