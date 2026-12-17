import { FundusError } from "@fundusstack/core";
import type { KeyRing } from "@fundusstack/secrets";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { SignInOutcome } from "../interfaces/SignInOutcome.ts";
import type { SignInStep } from "../interfaces/SignInStep.ts";
import type { VerificationResult } from "../interfaces/VerificationResult.ts";
import type { VerifyMfaInput } from "../interfaces/VerifyMfaInput.ts";
import { activatePendingFactor } from "./activatePendingFactor.ts";
import { assertSignInStatus } from "./assertSignInStatus.ts";
import { checkMfaCode } from "./checkMfaCode.ts";
import { codePointerOf } from "./codePointerOf.ts";
import { completeSignIn } from "./completeSignIn.ts";
import { mfaKeyRingOf } from "./mfaKeyRingOf.ts";
import { loadSignIn } from "./loadSignIn.ts";
import { recordSignInFailure } from "./recordSignInFailure.ts";
import { signInRealmOfHost } from "./signInRealmOfHost.ts";
import { unwrapVerification } from "./unwrapVerification.ts";
import { withRealmTransaction } from "../../../services/withRealmTransaction.ts";

/**
 * Verifies the second factor of a sign-in and completes it with a session
 * (`mfa: true`). In `mfa_enrollment_required` the code must come from the
 * app being enrolled, which becomes active and returns its recovery codes
 * once (`409` before `enroll-mfa`); in `mfa_required` a code of any active app or an unused recovery
 * code counts. A wrong code uses an attempt and is `422`.
 */
export async function verifySignInMfa(
  context: RequestContext,
  input: VerifyMfaInput,
): Promise<SignInOutcome> {
  const realm = signInRealmOfHost(context);
  const keyRing = await mfaKeyRingOf(context, realm);
  const result = await withRealmTransaction(context, {
    realm,
    work: async (transaction): Promise<VerificationResult> => {
      const signIn = await loadSignIn(transaction, input);
      assertSignInStatus(signIn, ["mfa_required", "mfa_enrollment_required"]);
      if (signIn.status === "mfa_enrollment_required" && signIn.pendingFactorId === null) {
        throw new FundusError("conflict", "Enrol an authenticator app first (enroll-mfa).", { status: 409 });
      }
      const step = { transaction, realm, signIn, keyRing };
      return signIn.status === "mfa_enrollment_required"
        ? verifyEnrollment(context, step, input)
        : verifyActiveFactor(context, step, input);
    },
  });
  return unwrapVerification(result);
}

/** Completes a sign-in with the first code of the app being enrolled. */
async function verifyEnrollment(
  context: RequestContext,
  step: SignInStep & { readonly keyRing: KeyRing },
  input: VerifyMfaInput,
): Promise<VerificationResult> {
  const recoveryCodes = await activatePendingFactor(context, { ...step, ...input });
  if (recoveryCodes === undefined)
    return recordSignInFailure(context, { ...step, pointer: codePointerOf(input) });
  const outcome = await completeSignIn(context, { ...step, mfa: true });
  return { kind: "verified", outcome: { ...outcome, recoveryCodes } };
}

/** Completes a sign-in with a code of an active app or a recovery code. */
async function verifyActiveFactor(
  context: RequestContext,
  step: SignInStep & { readonly keyRing: KeyRing },
  input: VerifyMfaInput,
): Promise<VerificationResult> {
  const subjectId = step.signIn.subjectId ?? "";
  const accepted = await checkMfaCode(context, { ...step, ...input, subjectId });
  if (!accepted) return recordSignInFailure(context, { ...step, pointer: codePointerOf(input) });
  return { kind: "verified", outcome: await completeSignIn(context, { ...step, mfa: true }) };
}
