import { notFoundError } from "../../../shared/authorization/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { RecoveryCodeSet } from "../interfaces/RecoveryCodeSet.ts";
import type { UserFactorInput } from "../interfaces/UserFactorInput.ts";
import { lockMfaFactor } from "../repositories/lockMfaFactor.ts";
import { readRecoveryCodeSet } from "../repositories/readRecoveryCodeSet.ts";
import { assertOwnUser } from "./assertOwnUser.ts";
import { userRealmOf } from "./userRealmOf.ts";
import { withRealmTransaction } from "./withRealmTransaction.ts";

/**
 * Counts the unused recovery codes of one of the caller's authenticator
 * apps. Someone else's app, an unknown one or a pending one (which has no
 * codes yet) is `404`.
 */
export async function readUserRecoveryCodes(
  context: RequestContext,
  input: UserFactorInput,
): Promise<RecoveryCodeSet> {
  assertOwnUser(context, input);
  const set = await withRealmTransaction(context, {
    realm: userRealmOf(context),
    work: async (transaction) => {
      const factor = await lockMfaFactor(transaction, { subjectId: input.userId, factorId: input.factorId });
      return factor === undefined ? undefined : readRecoveryCodeSet(transaction, { factorId: factor.id });
    },
  });
  if (set === undefined) throw notFoundError("The recovery codes");
  return set;
}
