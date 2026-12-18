import { FundusError } from "@fundusstack/core";
import { notFoundError } from "../../../errors/notFoundError.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { findUserById } from "../../../repositories/findUserById.ts";
import type { UserFactorInput } from "../interfaces/UserFactorInput.ts";
import { countActiveMfaFactors } from "../repositories/countActiveMfaFactors.ts";
import { deleteMfaFactor } from "../repositories/deleteMfaFactor.ts";
import { lockMfaFactor } from "../repositories/lockMfaFactor.ts";
import { assertRecentAuthentication } from "./assertRecentAuthentication.ts";
import { syncUserMfaEnabled } from "./syncUserMfaEnabled.ts";
import { userRealmOf } from "./userRealmOf.ts";
import { withRealmTransaction } from "../../../services/withRealmTransaction.ts";

import { computeEtag, toHttpError } from "@fundusstack/server";
import { assertIfMatch } from "../../../services/assertIfMatch.ts";
import type { IfMatchCondition } from "../../../interfaces/IfMatchCondition.ts";
import { toMfaFactorResource } from "./toMfaFactorResource.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";
/**
 * Removes one of the caller's authenticator apps with its recovery codes
 * and emits `platform.mfa_factor.deleted`; `mfaEnabled` follows. An active app needs
 * a recent session (`403`), and the last active one stays while MFA is
 * required for the user (`409` `mfa_required`). Someone else's app is `404`.
 * `If-Match` is not required; when sent, a mismatch is `412` (policy 08 § 8.10 (4)).
 */
export async function deleteUserMfaFactor(
  context: RequestContext,
  input: UserFactorInput & IfMatchCondition,
): Promise<void> {
  const tenant = orThrowHttpError(requestTenantOf(context));
  await withRealmTransaction(context, {
    realm: userRealmOf(context),
    work: async (transaction) => {
      const factor = await lockMfaFactor(transaction, { subjectId: input.userId, factorId: input.factorId });
      if (factor === undefined) throw toHttpError(notFoundError("The authenticator app"));
      if (input.ifMatch !== undefined) {
        assertIfMatch({
          ifMatch: input.ifMatch,
          currentEtag: computeEtag(toMfaFactorResource(context, factor)),
        });
      }
      if (factor.status === "active") {
        assertRecentAuthentication(context);
        const user = await findUserById(transaction, { userId: input.userId });
        const required = tenant.settings.security.mfaRequired || user?.breakGlass === true;
        if (required && (await countActiveMfaFactors(transaction, { subjectId: input.userId })) === 1) {
          throw new FundusError("mfa_required", "MFA is required: add another authenticator app first.", {
            status: 409,
          });
        }
      }
      await deleteMfaFactor(transaction, { factorId: factor.id });
      if (factor.status === "active")
        await syncUserMfaEnabled(context, { transaction, userId: input.userId });
      await emitEvent(transaction, {
        type: "platform.mfa_factor.deleted",
        actor: { type: "user", id: input.userId },
        data: { factorId: factor.id },
      });
    },
  });
}
