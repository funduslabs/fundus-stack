import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { TenantTransaction } from "../../../interfaces/TenantTransaction.ts";
import { internalError } from "../../../services/internalError.ts";
import type { MfaFactor } from "../interfaces/MfaFactor.ts";
import type { NewMfaFactor } from "../interfaces/NewMfaFactor.ts";
import { identityMfaFactor } from "../tables/identityMfaFactor.ts";

/**
 * Inserts an authenticator app into the transaction's tenant or operator partition.
 */
export async function insertMfaFactor(
  transaction: TenantTransaction,
  input: NewMfaFactor,
): Promise<IResult<MfaFactor, IRequestError>> {
  const [factor] = await transaction.database
    .insert(identityMfaFactor)
    .values({ ...input, tenantId: transaction.tenantId })
    .returning();
  if (factor === undefined) return err(internalError("The authenticator app was not inserted."));
  return ok(factor);
}
