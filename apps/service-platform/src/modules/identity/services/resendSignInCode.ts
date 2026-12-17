import { createEmailCode } from "../../../shared/crypto/createEmailCode.ts";
import { hashCode } from "../../../shared/crypto/hashCode.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { SignInOutcome } from "../interfaces/SignInOutcome.ts";
import type { SignInRequestInput } from "../interfaces/SignInRequestInput.ts";
import { updateSignIn } from "../repositories/updateSignIn.ts";
import { assertResendAvailable } from "./assertResendAvailable.ts";
import { assertSignInStatus } from "./assertSignInStatus.ts";
import { loadSignIn } from "./loadSignIn.ts";
import { sendSignInCodeMail } from "./sendSignInCodeMail.ts";
import { signInRealmOfHost } from "./signInRealmOfHost.ts";
import { withRealmTransaction } from "../../../services/withRealmTransaction.ts";

/**
 * Sends a new code for a sign-in in `code_sent`: the previous code stops
 * working and the expiry restarts, but the attempts are not reset. At most
 * `signIn.maxResends` resends, one per `durations.signInCodeResend`.
 */
export async function resendSignInCode(
  context: RequestContext,
  input: SignInRequestInput,
): Promise<SignInOutcome> {
  const { durations } = context.config;
  const realm = signInRealmOfHost(context);
  const code = createEmailCode();
  const codeHash = await hashCode(code);
  const signIn = await withRealmTransaction(context, {
    realm,
    work: async (transaction) => {
      const current = await loadSignIn(transaction, input);
      const now = new Date();
      assertSignInStatus(current, ["code_sent"]);
      assertResendAvailable(current, now);
      const resendsRemaining = current.resendsRemaining - 1;
      return updateSignIn(transaction, {
        signInId: current.id,
        changes: {
          // Also for an address that cannot sign in (never mailed), so verifying takes as long (ADR 0014 §6.2).
          codeHash,
          expiresAt: new Date(now.getTime() + durations.signInCode),
          resendsRemaining,
          resendAvailableAt:
            resendsRemaining > 0 ? new Date(now.getTime() + durations.signInCodeResend) : null,
        },
      });
    },
  });
  if (signIn.subjectId !== null) sendSignInCodeMail(context, { to: signIn.email, code });
  return { signIn, realm };
}
