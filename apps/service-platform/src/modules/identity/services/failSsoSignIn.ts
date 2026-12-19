import { emitEvent } from "../../../repositories/emitEvent.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { runRealmTransaction } from "../../../services/runRealmTransaction.ts";
import type { IFailSsoSignInArgs } from "../interfaces/IFailSsoSignInArgs.ts";
import { updateSignIn } from "../repositories/updateSignIn.ts";
import { eventTypeOf } from "./eventTypeOf.ts";

/**
 * Ends a refused single sign-on as `failed`, emits `platform.sign_in.failed`
 * with the method `sso`, and logs why, without any token or secret. A
 * failure to record it is logged as well; the browser is refused either way.
 *
 * @param context - The request.
 * @param input - The realm, the sign-in and the refusal.
 */
export async function failSsoSignIn(context: IRequestContext, input: IFailSsoSignInArgs): Promise<void> {
  const { signIn, refusal } = input;
  context.logger.warn("single sign-on refused", {
    signInId: signIn.id,
    identityProviderId: signIn.identityProviderId,
    reason: refusal.detail,
    code: refusal.code,
  });
  const recorded = await runRealmTransaction(context, {
    realm: input.realm,
    work: async (transaction) => {
      const failed = await updateSignIn(transaction, { signInId: signIn.id, changes: { status: "failed" } });
      if (!failed.isOk) return failed;
      await emitEvent(transaction, {
        type: eventTypeOf(input.realm, "sign_in.failed"),
        actor: { type: "system" },
        data: { signInId: signIn.id, method: "sso", identityProviderId: signIn.identityProviderId },
      });
      return failed;
    },
  });
  if (!recorded.isOk) context.logger.error("refused single sign-on not recorded", { error: recorded.error });
}
