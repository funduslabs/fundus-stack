import { verifyCode } from "../../../shared/crypto/verifyCode.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { SignInOutcome } from "../interfaces/SignInOutcome.ts";
import type { VerificationResult } from "../interfaces/VerificationResult.ts";
import type { VerifyEmailCodeInput } from "../interfaces/VerifyEmailCodeInput.ts";
import { updateSignIn } from "../repositories/updateSignIn.ts";
import { assertSignInStatus } from "./assertSignInStatus.ts";
import { completeSignIn } from "./completeSignIn.ts";
import { decideMfaStep } from "./decideMfaStep.ts";
import { loadSignIn } from "./loadSignIn.ts";
import { recordSignInFailure } from "./recordSignInFailure.ts";
import { signInRealmOfHost } from "./signInRealmOfHost.ts";
import { unwrapVerification } from "./unwrapVerification.ts";
import { withRealmTransaction } from "../../../services/withRealmTransaction.ts";

/** Member of the request body that holds the emailed code. */
const CODE_POINTER = "/data/attributes/code";

/**
 * Verifies the emailed code of a sign-in in `code_sent`. A right code
 * completes the sign-in with a session, or moves it to `mfa_required` or
 * `mfa_enrollment_required`; a wrong one uses an attempt, emits
 * `platform.sign_in.failed` and is `422`.
 */
export async function verifySignInEmailCode(
  context: RequestContext,
  input: VerifyEmailCodeInput,
): Promise<SignInOutcome> {
  const realm = signInRealmOfHost(context);
  const result = await withRealmTransaction(context, {
    realm,
    work: async (transaction): Promise<VerificationResult> => {
      const signIn = await loadSignIn(transaction, input);
      assertSignInStatus(signIn, ["code_sent"]);
      const step = { transaction, realm, signIn };
      // The hash check runs for every address, so the answer takes as long whether or not it can sign in.
      const matches = await verifyCode({ code: input.code, hash: signIn.codeHash });
      if (signIn.subjectId === null || !matches) {
        return recordSignInFailure(context, { ...step, pointer: CODE_POINTER });
      }
      const mfaStep = await decideMfaStep(context, { transaction, realm, subjectId: signIn.subjectId });
      if (mfaStep === "none")
        return { kind: "verified", outcome: await completeSignIn(context, { ...step, mfa: false }) };
      const updated = await updateSignIn(transaction, {
        signInId: signIn.id,
        changes: { status: mfaStep, codeHash: null, resendAvailableAt: null },
      });
      return { kind: "verified", outcome: { signIn: updated, realm } };
    },
  });
  return unwrapVerification(result);
}
