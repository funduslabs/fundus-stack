import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { internalError } from "../../../services/internalError.ts";
import type { IRegeneratedRecoveryCodes } from "../interfaces/IRegeneratedRecoveryCodes.ts";
import type { IUserFactor } from "../interfaces/IUserFactor.ts";
import { lockMfaFactor } from "../repositories/lockMfaFactor.ts";
import { readRecoveryCodeSet } from "../repositories/readRecoveryCodeSet.ts";
import { assertRecentAuthentication } from "./assertRecentAuthentication.ts";
import { generateRecoveryCodes } from "./generateRecoveryCodes.ts";
import { userRealmOf } from "./userRealmOf.ts";
import { runRealmTransaction } from "../../../services/runRealmTransaction.ts";

/**
 * Replaces the recovery codes of one of the caller's active authenticator
 * apps and returns the new ones once (`platform.recovery_codes.generated`). A
 * pending app is `409`; the session must be recent (`403`); someone else's
 * app is `404`.
 *
 * @param context - The context of the request.
 * @param input - The user and the app.
 * @returns The new codes, or why they were not generated.
 */
export async function regenerateUserRecoveryCodes(
  context: IRequestContext,
  input: IUserFactor,
): Promise<IResult<IRegeneratedRecoveryCodes, IRequestError>> {
  const realm = userRealmOf(context);
  if (!realm.isOk) return realm;
  return runRealmTransaction(context, {
    realm: realm.value,
    work: async (transaction) => {
      const factor = await lockMfaFactor(transaction, { subjectId: input.userId, factorId: input.factorId });
      if (factor === undefined) return err(notFoundError("The authenticator app"));
      if (factor.status !== "active") {
        return err({ code: "conflict", detail: "Only an active authenticator app has recovery codes." });
      }
      const recent = assertRecentAuthentication(context);
      if (!recent.isOk) return recent;
      const recoveryCodes = await generateRecoveryCodes(context, { transaction, realm: realm.value, factor });
      const set = await readRecoveryCodeSet(transaction, { factorId: factor.id });
      if (set === undefined) return err(internalError(`The new recovery codes of ${factor.id} are gone.`));
      return ok({ set, recoveryCodes });
    },
  });
}
