import { type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import { createEmailCode } from "../../../services/createEmailCode.ts";
import { hashCode } from "../../../services/hashCode.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { TenantTransaction } from "../../../interfaces/TenantTransaction.ts";
import type { SignIn } from "../interfaces/SignIn.ts";
import type { SignInOutcome } from "../interfaces/SignInOutcome.ts";
import type { SignInRequestInput } from "../interfaces/SignInRequestInput.ts";
import { updateSignIn } from "../repositories/updateSignIn.ts";
import { assertResendAvailable } from "./assertResendAvailable.ts";
import { assertSignInStatus } from "./assertSignInStatus.ts";
import { loadSignIn } from "./loadSignIn.ts";
import { sendSignInCodeMail } from "./sendSignInCodeMail.ts";
import { signInRealmOfHost } from "./signInRealmOfHost.ts";
import { runRealmTransaction } from "../../../services/runRealmTransaction.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * Sends a new code for a sign-in in `code_sent`: the previous code stops
 * working and the expiry restarts, but the attempts are not reset. At most
 * `signIn.maxResends` resends, one per `durations.signInCodeResend`.
 *
 * @param context - The context of the request.
 * @param input - The sign-in and the secret of the interaction cookie.
 * @returns The sign-in, or why no code was sent.
 */
export async function resendSignInCode(
  context: RequestContext,
  input: SignInRequestInput,
): Promise<IResult<SignInOutcome, RequestError>> {
  const realm = signInRealmOfHost(context);
  if (!realm.isOk) return realm;
  const code = createEmailCode();
  const codeHash = await hashCode(code);
  const signIn = await runRealmTransaction(context, {
    realm: realm.value,
    work: (transaction) => renewCode(context, transaction, { ...input, codeHash }),
  });
  if (!signIn.isOk) return signIn;
  if (signIn.value.subjectId !== null) sendSignInCodeMail(context, { to: signIn.value.email, code });
  return ok({ signIn: signIn.value, realm: realm.value });
}

/** Replaces the code hash of the sign-in when a resend is available. */
async function renewCode(
  context: RequestContext,
  transaction: TenantTransaction,
  input: SignInRequestInput & { readonly codeHash: string },
): Promise<IResult<SignIn, RequestError>> {
  const { durations } = usePlatformConfig();
  const current = await loadSignIn(transaction, input);
  if (!current.isOk) return current;
  const now = new Date();
  const status = assertSignInStatus(current.value, ["code_sent"]);
  if (!status.isOk) return status;
  const available = assertResendAvailable(current.value, now);
  if (!available.isOk) return available;
  const resendsRemaining = current.value.resendsRemaining - 1;
  return updateSignIn(transaction, {
    signInId: current.value.id,
    changes: {
      // Also for an address that cannot sign in (never mailed), so verifying takes as long (ADR 0014 §6.2).
      codeHash: input.codeHash,
      expiresAt: new Date(now.getTime() + durations.signInCode),
      resendsRemaining,
      resendAvailableAt: resendsRemaining > 0 ? new Date(now.getTime() + durations.signInCodeResend) : null,
    },
  });
}
