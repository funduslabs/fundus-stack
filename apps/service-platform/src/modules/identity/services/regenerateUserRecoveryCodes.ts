import { FundusError } from "@funduslabs/core";
import { notFoundError } from "../../../shared/authorization/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { RegeneratedRecoveryCodes } from "../interfaces/RegeneratedRecoveryCodes.ts";
import type { UserFactorInput } from "../interfaces/UserFactorInput.ts";
import { lockMfaFactor } from "../repositories/lockMfaFactor.ts";
import { readRecoveryCodeSet } from "../repositories/readRecoveryCodeSet.ts";
import { assertOwnUser } from "./assertOwnUser.ts";
import { assertRecentAuthentication } from "./assertRecentAuthentication.ts";
import { generateRecoveryCodes } from "./generateRecoveryCodes.ts";
import { userRealmOf } from "./userRealmOf.ts";
import { withRealmTransaction } from "./withRealmTransaction.ts";

/**
 * Replaces the recovery codes of one of the caller's active authenticator
 * apps and returns the new ones once (`platform.recovery_codes.generated`). A
 * pending app is `409`; the session must be recent (`403`); someone else's
 * app is `404`.
 */
export async function regenerateUserRecoveryCodes(
  context: RequestContext,
  input: UserFactorInput,
): Promise<RegeneratedRecoveryCodes> {
  assertOwnUser(context, input);
  const realm = userRealmOf(context);
  return withRealmTransaction(context, {
    realm,
    work: async (transaction) => {
      const factor = await lockMfaFactor(transaction, { subjectId: input.userId, factorId: input.factorId });
      if (factor === undefined) throw notFoundError("The authenticator app");
      if (factor.status !== "active") {
        throw new FundusError("conflict", "Only an active authenticator app has recovery codes.", {
          status: 409,
        });
      }
      assertRecentAuthentication(context);
      const recoveryCodes = await generateRecoveryCodes(context, { transaction, realm, factor });
      const set = await readRecoveryCodeSet(transaction, { factorId: factor.id });
      if (set === undefined) throw new Error(`The new recovery codes of ${factor.id} are gone.`);
      return { set, recoveryCodes };
    },
  });
}
