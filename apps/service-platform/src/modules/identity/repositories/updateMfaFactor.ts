import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../interfaces/TenantTransaction.ts";
import { internalError } from "../../../services/internalError.ts";
import type { MfaFactor } from "../interfaces/MfaFactor.ts";
import type { UpdateMfaFactorInput } from "../interfaces/UpdateMfaFactorInput.ts";
import { identityMfaFactor } from "../tables/identityMfaFactor.ts";

/**
 * Changes an authenticator app and returns it as stored.
 */
export async function updateMfaFactor(
  transaction: TenantTransaction,
  input: UpdateMfaFactorInput,
): Promise<IResult<MfaFactor, IRequestError>> {
  const [factor] = await transaction.database
    .update(identityMfaFactor)
    .set(input.changes)
    .where(
      and(eq(identityMfaFactor.tenantId, transaction.tenantId), eq(identityMfaFactor.id, input.factorId)),
    )
    .returning();
  if (factor === undefined)
    return err(internalError(`Authenticator app ${input.factorId} was not found for the update.`));
  return ok(factor);
}
