import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IRecoveryCodeSet } from "../interfaces/IRecoveryCodeSet.ts";
import type { IUserFactor } from "../interfaces/IUserFactor.ts";
import { lockMfaFactor } from "../repositories/lockMfaFactor.ts";
import { readRecoveryCodeSet } from "../repositories/readRecoveryCodeSet.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";

/**
 * Counts the unused recovery codes of one of the caller's authenticator
 * apps. Someone else's app, an unknown one or a pending one (which has no
 * codes yet) is `404`.
 *
 * @param context - The context of the request.
 * @param input - The user and the app.
 * @returns The count, or `404`.
 */
export async function readUserRecoveryCodes(
  context: IRequestContext,
  input: IUserFactor,
): Promise<IResult<IRecoveryCodeSet, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: async (transaction) => {
      const factor = await lockMfaFactor(transaction, { subjectId: input.userId, factorId: input.factorId });
      const set =
        factor === undefined ? undefined : await readRecoveryCodeSet(transaction, { factorId: factor.id });
      return set === undefined ? err(notFoundError("The recovery codes")) : ok(set);
    },
  });
}
