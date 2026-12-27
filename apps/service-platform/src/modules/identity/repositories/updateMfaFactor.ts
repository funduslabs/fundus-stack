import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { internalError } from "../../../services/internalError.ts";
import type { IMfaFactor } from "../interfaces/IMfaFactor.ts";
import type { IUpdateMfaFactorArgs } from "../interfaces/IUpdateMfaFactorArgs.ts";
import { identityMfaFactor } from "../tables/identityMfaFactor.ts";

/**
 * Changes an authenticator app and returns it as stored.
 *
 * @param transaction - The transaction of the tenant or operator partition the app belongs to.
 * @param input - The id of the app and the columns to change.
 * @returns The updated app, or `internal` when it does not exist.
 */
export async function updateMfaFactor(
  transaction: ITenantTransaction,
  input: IUpdateMfaFactorArgs,
): Promise<IResult<IMfaFactor, IRequestError>> {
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
