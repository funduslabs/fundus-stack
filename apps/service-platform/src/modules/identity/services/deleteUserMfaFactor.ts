import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { checkIfMatch, computeEtag, type IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IIfMatchCondition } from "../../../interfaces/IIfMatchCondition.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { findUserById } from "../../../repositories/findUserById.ts";
import type { IUserFactor } from "../interfaces/IUserFactor.ts";
import { countActiveMfaFactors } from "../repositories/countActiveMfaFactors.ts";
import { deleteMfaFactor } from "../repositories/deleteMfaFactor.ts";
import { lockMfaFactor } from "../repositories/lockMfaFactor.ts";
import { assertRecentAuthentication } from "./assertRecentAuthentication.ts";
import { syncUserMfaEnabled } from "./syncUserMfaEnabled.ts";
import { toMfaFactorResource } from "./toMfaFactorResource.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";

/**
 * Removes one of the caller's authenticator apps with its recovery codes
 * and emits `platform.mfa_factor.deleted`; `isMfaEnabled` follows. An active app needs
 * a recent session (`403`), and the last active one stays while MFA is
 * required for the user (`409` `mfa_required`). Someone else's app is `404`.
 * `If-Match` is not required; when sent, a mismatch is `412` (policy 08 § 8.10 (4)).
 *
 * @param context - The context of the request.
 * @param input - The user, the app and the `If-Match` condition.
 * @returns Nothing, or why the app was not removed.
 */
export async function deleteUserMfaFactor(
  context: IRequestContext,
  input: IUserFactor & IIfMatchCondition,
): Promise<IResult<void, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: async (transaction) => {
      const factor = await lockMfaFactor(transaction, { subjectId: input.userId, factorId: input.factorId });
      if (factor === undefined) return err(notFoundError("The authenticator app"));
      if (input.ifMatch !== undefined) {
        const currentEtag = computeEtag(toMfaFactorResource(context, factor));
        const matches = checkIfMatch({ ifMatch: input.ifMatch, currentEtag });
        if (!matches.isOk) return matches;
      }
      if (factor.status === "active") {
        const kept = await assertActiveFactorRemovable(context, transaction, {
          tenant: tenant.value,
          userId: input.userId,
        });
        if (!kept.isOk) return kept;
      }
      await deleteMfaFactor(transaction, { factorId: factor.id });
      if (factor.status === "active")
        await syncUserMfaEnabled(context, { transaction, userId: input.userId });
      await emitEvent(transaction, {
        type: "platform.mfa_factor.deleted",
        actor: { type: "user", id: input.userId },
        data: { factorId: factor.id },
      });
      return ok(undefined);
    },
  });
}

/** Refuses removing an active app without a recent session, or the last one while MFA is required. */
async function assertActiveFactorRemovable(
  context: IRequestContext,
  transaction: ITenantTransaction,
  input: { readonly tenant: ITenant; readonly userId: string },
): Promise<IResult<void, IRequestError>> {
  const recent = assertRecentAuthentication(context);
  if (!recent.isOk) return recent;
  const user = await findUserById(transaction, { userId: input.userId });
  const isRequired = input.tenant.settings.security.isMfaRequired || user?.isBreakGlass === true;
  if (isRequired && (await countActiveMfaFactors(transaction, { subjectId: input.userId })) === 1) {
    return err({ code: "mfa_required", detail: "MFA is required: add another authenticator app first." });
  }
  return ok(undefined);
}
