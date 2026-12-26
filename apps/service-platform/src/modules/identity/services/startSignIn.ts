import { createUuidV7, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { createEmailCode } from "../../../services/createEmailCode.ts";
import { createOpaqueToken } from "../../../services/createOpaqueToken.ts";
import { hashCode } from "../../../services/hashCode.ts";
import { hashToken } from "../../../services/hashToken.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ISignInCodeClaim } from "../interfaces/ISignInCodeClaim.ts";
import type { ISignInCodeLane } from "../interfaces/ISignInCodeLane.ts";
import type { ISignInOutcome } from "../interfaces/ISignInOutcome.ts";
import type { IStartSignInArgs } from "../interfaces/IStartSignInArgs.ts";
import { insertSignIn } from "../repositories/insertSignIn.ts";
import { claimSignInCode } from "./claimSignInCode.ts";
import { findSignInSubject } from "./findSignInSubject.ts";
import { limitSignInsOfAddress } from "./limitSignInsOfAddress.ts";
import { mailSignInCode } from "./mailSignInCode.ts";
import { nextResendAt } from "./nextResendAt.ts";
import { mailPartitionOf } from "../../../services/mailPartitionOf.ts";
import { openMailBatch } from "../../../services/openMailBatch.ts";
import { signInCodeLaneOf } from "./signInCodeLaneOf.ts";
import { signInRealmFor } from "./signInRealmFor.ts";
import { runRealmTransaction } from "../../../services/runRealmTransaction.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * Starts a passwordless sign-in: limits sign-ins per
 * address, stores the sign-in bound to a new interaction cookie and, in
 * the same transaction, the mail with a 6-digit code when the address can
 * sign in. Shortly after another mail to the address no further one goes out
 * and the sign-in takes the code of that mail (`claimSignInCode`). The answer
 * is the same, and takes as long, when the address cannot sign in, so accounts
 * cannot be enumerated.
 *
 * @param context - The context of the request.
 * @param input - The address and the principal type.
 * @returns The new sign-in, or why it was refused.
 */
export async function startSignIn(
  context: IRequestContext,
  input: IStartSignInArgs,
): Promise<IResult<ISignInOutcome, IRequestError>> {
  const realm = signInRealmFor(context, input.principalType);
  if (!realm.isOk) return realm;
  const email = input.email.toLowerCase();
  const lane = await admitSignIn(context, { realm: realm.value, email });
  if (!lane.isOk) return lane;
  const interactionSecret = createOpaqueToken();
  const now = Date.now();
  const expiresAt = new Date(now + usePlatformConfig().durations.signInCode);
  const mails = await openMailBatch(mailPartitionOf(realm.value));
  if (!mails.isOk) return mails;
  const claimed = await claimNewCode(lane.value);
  if (!claimed.isOk) return claimed;
  const signIn = await runRealmTransaction(context, {
    realm: realm.value,
    work: async (transaction) => {
      const subjectId = await findSignInSubject({ transaction, realm: realm.value, email });
      const signInId = createUuidV7();
      const mail = { mails: mails.value, signInId, subjectId, expiresAt };
      const mailed = await mailSignInCode(context, transaction, { ...lane.value, ...claimed.value, ...mail });
      if (!mailed.isOk) return mailed;
      return insertSignIn(transaction, {
        ...newSignInOf(now, expiresAt, claimed.value.claim),
        id: signInId,
        principalType: realm.value.kind,
        email,
        subjectId,
        // Also for an address that cannot sign in (never mailed), so verifying takes as long.
        codeHash: claimed.value.claim.codeHash,
        interactionHash: hashToken(interactionSecret),
      });
    },
  });
  return signIn.isOk ? ok({ signIn: signIn.value, realm: realm.value, interactionSecret }) : signIn;
}

/** Counts the sign-in of the address, apart for a known browser; refused beyond the limits. */
async function admitSignIn(
  context: IRequestContext,
  input: Pick<ISignInCodeLane, "realm" | "email">,
): Promise<IResult<ISignInCodeLane, IRequestError>> {
  const lane = await runRealmTransaction(context, {
    realm: input.realm,
    work: async (transaction) => ok(await signInCodeLaneOf(context, { transaction, ...input })),
  });
  if (!lane.isOk) return lane;
  const limited = await limitSignInsOfAddress(context, lane.value);
  return limited.isOk ? lane : limited;
}

/** Creates a code and claims it for the sign-in, which may get the one that is out instead. */
async function claimNewCode(
  lane: ISignInCodeLane,
): Promise<IResult<{ readonly code: string; readonly claim: ISignInCodeClaim }, IRequestError>> {
  const code = createEmailCode();
  const claim = await claimSignInCode({ ...lane, codeHash: await hashCode(code) });
  return claim.isOk ? ok({ code, claim: claim.value }) : claim;
}

/** The status, attempts, resends and expiry of a new sign-in whose code was sent now. */
function newSignInOf(now: number, expiresAt: Date, claim: ISignInCodeClaim) {
  const config = usePlatformConfig();
  return {
    status: "code_sent" as const,
    attemptsRemaining: config.signIn.maxAttempts,
    resendsRemaining: config.signIn.maxResends,
    resendAvailableAt: nextResendAt({
      resendsRemaining: config.signIn.maxResends,
      now,
      expiresAt,
      nextMailInMs: claim.nextMailInMs,
    }),
    expiresAt,
  };
}
