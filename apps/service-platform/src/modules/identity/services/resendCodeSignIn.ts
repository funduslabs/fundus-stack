import { type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { createEmailCode } from "../../../services/createEmailCode.ts";
import { hashCode } from "../../../services/hashCode.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ISignIn } from "../interfaces/ISignIn.ts";
import type { ISignInOutcome } from "../interfaces/ISignInOutcome.ts";
import type { ISignInRequest } from "../interfaces/ISignInRequest.ts";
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
export async function resendCodeSignIn(
  context: IRequestContext,
  input: ISignInRequest,
): Promise<IResult<ISignInOutcome, IRequestError>> {
  const realm = signInRealmOfHost(context);
  if (!realm.isOk) return realm;
  const code = createEmailCode();
  const codeHash = await hashCode(code);
  const signIn = await runRealmTransaction(context, {
    realm: realm.value,
    work: (transaction) => renewCode(transaction, { ...input, codeHash }),
  });
  if (!signIn.isOk) return signIn;
  const { subjectId, email } = signIn.value;
  if (subjectId !== null && email !== null) sendSignInCodeMail(context, { to: email, code });
  return ok({ signIn: signIn.value, realm: realm.value });
}

/** Replaces the code hash of the sign-in when a resend is available. */
async function renewCode(
  transaction: ITenantTransaction,
  input: ISignInRequest & { readonly codeHash: string },
): Promise<IResult<ISignIn, IRequestError>> {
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
      // Also for an address that cannot sign in (never mailed), so verifying takes as long.
      codeHash: input.codeHash,
      expiresAt: new Date(now.getTime() + durations.signInCode),
      resendsRemaining,
      resendAvailableAt: resendsRemaining > 0 ? new Date(now.getTime() + durations.signInCodeResend) : null,
    },
  });
}
