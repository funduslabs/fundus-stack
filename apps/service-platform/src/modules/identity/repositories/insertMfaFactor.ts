import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { internalError } from "../../../services/internalError.ts";
import type { IMfaFactor } from "../interfaces/IMfaFactor.ts";
import type { INewMfaFactor } from "../interfaces/INewMfaFactor.ts";
import { identityMfaFactor } from "../tables/identityMfaFactor.ts";

/**
 * Inserts an authenticator app into the transaction's tenant or operator partition.
 *
 * @param transaction - The transaction of the tenant or operator partition the user belongs to.
 * @param input - The columns of the new app except its tenant.
 * @returns The inserted app, or `internal` when no row came back.
 */
export async function insertMfaFactor(
  transaction: ITenantTransaction,
  input: INewMfaFactor,
): Promise<IResult<IMfaFactor, IRequestError>> {
  const [factor] = await transaction.database
    .insert(identityMfaFactor)
    .values({ ...input, tenantId: transaction.tenantId })
    .returning();
  if (factor === undefined) return err(internalError("The authenticator app was not inserted."));
  return ok(factor);
}
