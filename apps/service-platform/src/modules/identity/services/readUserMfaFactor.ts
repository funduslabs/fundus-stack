import { notFoundError } from "../../../shared/authorization/notFoundError.ts";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { MfaFactor } from "../interfaces/MfaFactor.ts";
import type { UserFactorInput } from "../interfaces/UserFactorInput.ts";
import { findMfaFactor } from "../repositories/findMfaFactor.ts";

/**
 * Reads one authenticator app of a user; someone else's is `404`.
 */
export async function readUserMfaFactor(context: RequestContext, input: UserFactorInput): Promise<MfaFactor> {
  const factor = await withTenantTransaction(context, {
    tenantId: requestTenantOf(context).id,
    work: (transaction) => findMfaFactor(transaction, { factorId: input.factorId }),
  });
  if (factor === undefined || factor.subjectId !== input.userId) throw notFoundError("The authenticator app");
  return factor;
}
