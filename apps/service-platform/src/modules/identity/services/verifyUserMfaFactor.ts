import { FundusError } from "@funduslabs/core";
import { notFoundError } from "../../../shared/authorization/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ActivatedMfaFactor } from "../interfaces/ActivatedMfaFactor.ts";
import type { VerifyUserMfaFactorInput } from "../interfaces/VerifyUserMfaFactorInput.ts";
import { lockMfaFactor } from "../repositories/lockMfaFactor.ts";
import { activateMfaFactor } from "./activateMfaFactor.ts";
import { assertOwnUser } from "./assertOwnUser.ts";
import { mfaKeyRingOf } from "./mfaKeyRingOf.ts";
import { userRealmOf } from "./userRealmOf.ts";
import { withRealmTransaction } from "./withRealmTransaction.ts";
import { wrongCodeError } from "./wrongCodeError.ts";

/**
 * Activates one of the caller's pending authenticator apps with its first
 * code and returns its recovery codes once. An app of someone else or an
 * unknown one is `404`, an active one `409`, a wrong code `422`.
 */
export async function verifyUserMfaFactor(
  context: RequestContext,
  input: VerifyUserMfaFactorInput,
): Promise<ActivatedMfaFactor> {
  assertOwnUser(context, input);
  const realm = userRealmOf(context);
  const keyRing = await mfaKeyRingOf(context, realm);
  return withRealmTransaction(context, {
    realm,
    work: async (transaction) => {
      const factor = await lockMfaFactor(transaction, { subjectId: input.userId, factorId: input.factorId });
      if (factor === undefined) throw notFoundError("The authenticator app");
      if (factor.status === "active") {
        throw new FundusError("conflict", "The authenticator app is active already.", { status: 409 });
      }
      const activated = await activateMfaFactor(context, {
        transaction,
        realm,
        factor,
        code: input.code,
        keyRing,
      });
      if (activated === undefined) throw wrongCodeError("/data/attributes/code");
      return activated;
    },
  });
}
