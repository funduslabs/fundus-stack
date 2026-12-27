import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IKeyRing } from "@fundusstack/server-sdk/secrets";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IRealmTransactionStep } from "../interfaces/IRealmTransactionStep.ts";
import type { ISignInOutcome } from "../interfaces/ISignInOutcome.ts";
import type { ISignInStep } from "../interfaces/ISignInStep.ts";
import type { IVerificationResult } from "../interfaces/IVerificationResult.ts";
import type { IVerifyMfaSignInArgs } from "../interfaces/IVerifyMfaSignInArgs.ts";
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
import { runRealmTransaction } from "../../../services/runRealmTransaction.ts";

/**
 * Verifies the second factor of a sign-in and completes it with a session
 * (`hasMfa: true`). In `mfa_enrollment_required` the code must come from the
 * app being enrolled, which becomes active and returns its recovery codes
 * once (`409` before `enroll-mfa`); in `mfa_required` a code of any active app or an unused recovery
 * code counts. A wrong code uses an attempt and is `422`.
 *
 * @param context - The context of the request.
 * @param input - The sign-in, the secret of the interaction cookie and the code.
 * @returns The outcome, or why the code was refused.
 */
export async function verifyMfaSignIn(
  context: IRequestContext,
  input: IVerifyMfaSignInArgs,
): Promise<IResult<ISignInOutcome, IRequestError>> {
  const realm = signInRealmOfHost(context);
  if (!realm.isOk) return realm;
  const ring = await mfaKeyRingOf(realm.value);
  if (!ring.isOk) return ring;
  const keyRing = ring.value;
  const result = await runRealmTransaction(context, {
    realm: realm.value,
    work: (transaction) => verifyInTransaction(context, { transaction, realm: realm.value, keyRing }, input),
  });
  return result.isOk ? unwrapVerification(result.value) : result;
}

/** Loads the sign-in and checks the code of the step it is in. */
async function verifyInTransaction(
  context: IRequestContext,
  realmStep: IRealmTransactionStep & { readonly keyRing: IKeyRing },
  input: IVerifyMfaSignInArgs,
): Promise<IResult<IVerificationResult, IRequestError>> {
  const signIn = await loadSignIn(realmStep.transaction, input);
  if (!signIn.isOk) return signIn;
  const status = assertSignInStatus(signIn.value, ["mfa_required", "mfa_enrollment_required"]);
  if (!status.isOk) return status;
  const isEnrolling = signIn.value.status === "mfa_enrollment_required";
  if (isEnrolling && signIn.value.pendingFactorId === null) {
    return err({ code: "conflict", detail: "Enrol an authenticator app first (enroll-mfa)." });
  }
  const step = { ...realmStep, signIn: signIn.value };
  return isEnrolling ? verifyEnrollment(context, step, input) : verifyActiveFactor(context, step, input);
}

/** Completes a sign-in with the first code of the app being enrolled. */
async function verifyEnrollment(
  context: IRequestContext,
  step: ISignInStep & { readonly keyRing: IKeyRing },
  input: IVerifyMfaSignInArgs,
): Promise<IResult<IVerificationResult, IRequestError>> {
  const recoveryCodes = await activatePendingFactor(context, { ...step, ...input });
  if (!recoveryCodes.isOk) return recoveryCodes;
  if (recoveryCodes.value === undefined)
    return recordSignInFailure(context, { ...step, pointer: codePointerOf(input) });
  const outcome = await completeSignIn(context, { ...step, hasMfa: true });
  if (!outcome.isOk) return outcome;
  return ok({ kind: "verified", outcome: { ...outcome.value, recoveryCodes: recoveryCodes.value } });
}

/** Completes a sign-in with a code of an active app or a recovery code. */
async function verifyActiveFactor(
  context: IRequestContext,
  step: ISignInStep & { readonly keyRing: IKeyRing },
  input: IVerifyMfaSignInArgs,
): Promise<IResult<IVerificationResult, IRequestError>> {
  const subjectId = step.signIn.subjectId ?? "";
  const accepted = await checkMfaCode(context, { ...step, ...input, subjectId });
  if (!accepted.isOk) return accepted;
  if (!accepted.value) return recordSignInFailure(context, { ...step, pointer: codePointerOf(input) });
  const outcome = await completeSignIn(context, { ...step, hasMfa: true });
  return outcome.isOk ? ok({ kind: "verified", outcome: outcome.value }) : outcome;
}
