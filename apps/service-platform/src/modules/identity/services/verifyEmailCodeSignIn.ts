import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { verifyCode } from "../../../services/verifyCode.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IRealmTransactionStep } from "../interfaces/IRealmTransactionStep.ts";
import type { ISignInOutcome } from "../interfaces/ISignInOutcome.ts";
import type { IVerificationResult } from "../interfaces/IVerificationResult.ts";
import type { IVerifyEmailCodeSignInArgs } from "../interfaces/IVerifyEmailCodeSignInArgs.ts";
import { updateSignIn } from "../repositories/updateSignIn.ts";
import { assertSignInStatus } from "./assertSignInStatus.ts";
import { completeSignIn } from "./completeSignIn.ts";
import { decideMfaStep } from "./decideMfaStep.ts";
import { loadSignIn } from "./loadSignIn.ts";
import { mayCompleteEmailCode } from "./mayCompleteEmailCode.ts";
import { recordSignInFailure } from "./recordSignInFailure.ts";
import { signInRealmOfHost } from "./signInRealmOfHost.ts";
import { spendSignInCode } from "./spendSignInCode.ts";
import { unwrapVerification } from "./unwrapVerification.ts";
import { runRealmTransaction } from "../../../services/runRealmTransaction.ts";
import { deleteMailsOfTopic } from "../../../repositories/deleteMailsOfTopic.ts";

/** Member of the request body that holds the emailed code. */
const CODE_POINTER = "/data/attributes/code";

/**
 * Verifies the emailed code of a sign-in in `code_sent`. A right code
 * completes the sign-in with a session, or moves it to `mfa_required` or
 * `mfa_enrollment_required`, and is used up for every sign-in that shares it
 * (`spendSignInCode`); a wrong one uses an attempt, emits
 * `platform.sign_in.failed` and is `422`.
 *
 * @param context - The context of the request.
 * @param input - The sign-in, the secret of the interaction cookie and the code.
 * @returns The outcome, or why the code was refused.
 */
export async function verifyEmailCodeSignIn(
  context: IRequestContext,
  input: IVerifyEmailCodeSignInArgs,
): Promise<IResult<ISignInOutcome, IRequestError>> {
  const realm = signInRealmOfHost(context);
  if (!realm.isOk) return realm;
  const result = await runRealmTransaction(context, {
    realm: realm.value,
    work: (transaction) => verifyInTransaction(context, { transaction, realm: realm.value }, input),
  });
  return result.isOk ? unwrapVerification(result.value) : result;
}

/** Checks the code inside the transaction of the realm. */
async function verifyInTransaction(
  context: IRequestContext,
  realmStep: IRealmTransactionStep,
  input: IVerifyEmailCodeSignInArgs,
): Promise<IResult<IVerificationResult, IRequestError>> {
  const { transaction, realm } = realmStep;
  const signIn = await loadSignIn(transaction, input);
  if (!signIn.isOk) return signIn;
  const status = assertSignInStatus(signIn.value, ["code_sent"]);
  if (!status.isOk) return status;
  const step = { transaction, realm, signIn: signIn.value };
  // The hash check runs for every address, so the answer takes as long whether or not it can sign in.
  const isMatch = await verifyCode({ code: input.code, hash: signIn.value.codeHash });
  const { subjectId } = signIn.value;
  // A subject that may no longer use an email code fails like a wrong code, so the answer reveals nothing.
  if (
    subjectId === null ||
    !isMatch ||
    !(await mayCompleteEmailCode({ transaction, realm, subjectId })) ||
    !(await spendSignInCode(realm, signIn.value))
  )
    return recordSignInFailure(context, { ...step, pointer: CODE_POINTER });
  // It stays used when the transaction fails after this: the person asks for a new one, but nobody uses one twice.
  // The code is used up: a mail with it that still waits is not sent.
  await deleteMailsOfTopic(transaction, { kind: "sign-in-code", topics: [signIn.value.id] });
  const mfaStep = await decideMfaStep(context, { transaction, realm, subjectId });
  if (mfaStep === "none") {
    const outcome = await completeSignIn(context, { ...step, hasMfa: false });
    return outcome.isOk ? ok({ kind: "verified", outcome: outcome.value }) : outcome;
  }
  const updated = await updateSignIn(transaction, {
    signInId: signIn.value.id,
    changes: { status: mfaStep, codeHash: null, resendAvailableAt: null },
  });
  return updated.isOk ? ok({ kind: "verified", outcome: { signIn: updated.value, realm } }) : updated;
}
