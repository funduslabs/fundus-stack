import { createUuidV7, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { createEmailCode } from "../../../services/createEmailCode.ts";
import { createOpaqueToken } from "../../../services/createOpaqueToken.ts";
import { hashCode } from "../../../services/hashCode.ts";
import { hashToken } from "../../../services/hashToken.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ISignInRealm } from "../../../interfaces/ISignInRealm.ts";
import { enforceRateLimit } from "../../../services/enforceRateLimit.ts";
import type { ISignInOutcome } from "../interfaces/ISignInOutcome.ts";
import type { IStartSignInArgs } from "../interfaces/IStartSignInArgs.ts";
import { insertSignIn } from "../repositories/insertSignIn.ts";
import { findSignInSubject } from "./findSignInSubject.ts";
import { partitionOf } from "../../../services/partitionOf.ts";
import { sendSignInCodeMail } from "./sendSignInCodeMail.ts";
import { signInRealmFor } from "./signInRealmFor.ts";
import { runRealmTransaction } from "../../../services/runRealmTransaction.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * Starts a passwordless sign-in (ADR G-0012 §3.3): limits sign-ins per
 * address, stores the sign-in bound to a new interaction cookie and mails
 * a 6-digit code when the address can sign in. The answer is the same
 * when it cannot, so accounts cannot be enumerated.
 *
 * @param context - The context of the request.
 * @param input - The address and the principal type.
 * @returns The new sign-in, or why it was refused.
 */
export async function startSignIn(
  context: IRequestContext,
  input: IStartSignInArgs,
): Promise<IResult<ISignInOutcome, IRequestError>> {
  const config = usePlatformConfig();
  const realm = signInRealmFor(context, input.principalType);
  if (!realm.isOk) return realm;
  const email = input.email.toLowerCase();
  const limited = await limitSignInsOfAddress(realm.value, email);
  if (!limited.isOk) return limited;
  const interactionSecret = createOpaqueToken();
  const code = createEmailCode();
  const codeHash = await hashCode(code);
  const now = Date.now();
  const signIn = await runRealmTransaction(context, {
    realm: realm.value,
    work: async (transaction) => {
      const subjectId = await findSignInSubject({ transaction, realm: realm.value, email });
      return insertSignIn(transaction, {
        id: createUuidV7(),
        principalType: realm.value.kind,
        email,
        subjectId,
        status: "code_sent",
        // Also for an address that cannot sign in (never mailed), so verifying takes as long (ADR 0014 §6.2).
        codeHash,
        attemptsRemaining: config.signIn.maxAttempts,
        resendsRemaining: config.signIn.maxResends,
        resendAvailableAt:
          config.signIn.maxResends > 0 ? new Date(now + config.durations.signInCodeResend) : null,
        expiresAt: new Date(now + config.durations.signInCode),
        interactionHash: hashToken(interactionSecret),
      });
    },
  });
  if (!signIn.isOk) return signIn;
  if (signIn.value.subjectId !== null) sendSignInCodeMail(context, { to: email, code });
  return ok({ signIn: signIn.value, realm: realm.value, interactionSecret });
}

/** Counts a sign-in of the address in its realm; refused beyond the limit per window. */
async function limitSignInsOfAddress(
  realm: ISignInRealm,
  email: string,
): Promise<IResult<void, IRequestError>> {
  const config = usePlatformConfig();
  return enforceRateLimit({
    policy: "sign-in-address",
    key: `sign-in:${partitionOf(realm)}:${email}`,
    limit: config.rateLimits.signInsPerAddress,
    windowMs: config.durations.signInAddressWindow,
  });
}
