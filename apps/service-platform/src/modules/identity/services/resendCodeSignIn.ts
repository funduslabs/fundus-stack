import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { createEmailCode } from "../../../services/createEmailCode.ts";
import { hashCode } from "../../../services/hashCode.ts";
import { internalError } from "../../../services/internalError.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ISignIn } from "../interfaces/ISignIn.ts";
import type { ISignInOutcome } from "../interfaces/ISignInOutcome.ts";
import type { ISignInRequest } from "../interfaces/ISignInRequest.ts";
import { updateSignIn } from "../repositories/updateSignIn.ts";
import { assertResendAvailable } from "./assertResendAvailable.ts";
import { assertSignInStatus } from "./assertSignInStatus.ts";
import { claimSignInCode } from "./claimSignInCode.ts";
import { mailSignInCode } from "./mailSignInCode.ts";
import { nextResendAt } from "./nextResendAt.ts";
import { loadSignIn } from "./loadSignIn.ts";
import { signInCodeLaneOf } from "./signInCodeLaneOf.ts";
import type { ISignInRealm } from "../../../interfaces/ISignInRealm.ts";
import { signInRealmOfHost } from "./signInRealmOfHost.ts";
import { runRealmTransaction } from "../../../services/runRealmTransaction.ts";
import { mailPartitionOf } from "../../../services/mailPartitionOf.ts";
import { openMailBatch } from "../../../services/openMailBatch.ts";
import type { IMailBatch } from "../../../interfaces/IMailBatch.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * Sends a new code for a sign-in in `code_sent`: the previous code stops
 * working and the expiry restarts, but the attempts are not reset. At most
 * `signIn.maxResends` resends, with the pauses of `nextResendAt`. When
 * another sign-in of the address had a code mailed shortly before, this one
 * takes that code instead of a further mail (`claimSignInCode`).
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
  const mails = await openMailBatch(mailPartitionOf(realm.value));
  if (!mails.isOk) return mails;
  const signIn = await runRealmTransaction(context, {
    realm: realm.value,
    work: (transaction) =>
      renewCode(context, transaction, { ...input, realm: realm.value, codeHash, code, mails: mails.value }),
  });
  if (!signIn.isOk) return signIn;
  return ok({ signIn: signIn.value, realm: realm.value });
}

/**
 * Replaces the code hash of the sign-in when a resend is available, and
 * queues the mail with a new code, which replaces a waiting older one.
 */
async function renewCode(
  context: IRequestContext,
  transaction: ITenantTransaction,
  input: ISignInRequest & {
    readonly realm: ISignInRealm;
    readonly codeHash: string;
    readonly code: string;
    readonly mails: IMailBatch;
  },
): Promise<IResult<ISignIn, IRequestError>> {
  const { realm, code, mails } = input;
  const now = Date.now();
  const current = await loadResendable(transaction, input, new Date(now));
  if (!current.isOk) return current;
  const { id: signInId, email, subjectId } = current.value;
  if (email === null) return err(internalError(`Sign-in ${signInId} has a code but no address.`));
  const lane = await signInCodeLaneOf(context, { transaction, realm, email });
  const claim = await claimSignInCode({ ...lane, codeHash: input.codeHash });
  if (!claim.isOk) return claim;
  const resendsRemaining = current.value.resendsRemaining - 1;
  const expiresAt = new Date(now + usePlatformConfig().durations.signInCode);
  const mail = { mails, code, signInId, subjectId, expiresAt };
  const queued = await mailSignInCode(context, transaction, { ...lane, ...mail, claim: claim.value });
  if (!queued.isOk) return queued;
  return updateSignIn(transaction, {
    signInId,
    changes: {
      // Also for an address that cannot sign in (never mailed), so verifying takes as long.
      codeHash: claim.value.codeHash,
      expiresAt,
      resendsRemaining,
      resendAvailableAt: nextResendAt({
        resendsRemaining,
        now,
        expiresAt,
        nextMailInMs: claim.value.nextMailInMs,
      }),
    },
  });
}

/** Loads the sign-in when its code can be sent again now. */
async function loadResendable(
  transaction: ITenantTransaction,
  input: ISignInRequest,
  now: Date,
): Promise<IResult<ISignIn, IRequestError>> {
  const current = await loadSignIn(transaction, input);
  if (!current.isOk) return current;
  const status = assertSignInStatus(current.value, ["code_sent"]);
  if (!status.isOk) return status;
  const available = assertResendAvailable(current.value, now);
  return available.isOk ? current : available;
}
