import { toHttpError } from "@fundusstack/server";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { MfaFactor } from "../interfaces/MfaFactor.ts";
import type { UserFactorInput } from "../interfaces/UserFactorInput.ts";
import { findMfaFactor } from "../repositories/findMfaFactor.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Reads one authenticator app of a user; someone else's is `404`.
 */
export async function readUserMfaFactor(context: RequestContext, input: UserFactorInput): Promise<MfaFactor> {
  const factor = await withTenantTransaction(context, {
    tenantId: orThrowHttpError(requestTenantOf(context)).id,
    work: (transaction) => findMfaFactor(transaction, { factorId: input.factorId }),
  });
  if (factor === undefined || factor.subjectId !== input.userId)
    throw toHttpError(notFoundError("The authenticator app"));
  return factor;
}
