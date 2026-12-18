import { createUuidV7 } from "@fundusstack/core";
import { createEmailCode } from "../../../services/createEmailCode.ts";
import { createOpaqueToken } from "../../../services/createOpaqueToken.ts";
import { hashCode } from "../../../services/hashCode.ts";
import { hashToken } from "../../../services/hashToken.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { enforceRateLimit } from "../../../services/enforceRateLimit.ts";
import type { SignInOutcome } from "../interfaces/SignInOutcome.ts";
import type { StartSignInInput } from "../interfaces/StartSignInInput.ts";
import { insertSignIn } from "../repositories/insertSignIn.ts";
import { findSignInSubject } from "./findSignInSubject.ts";
import { partitionOf } from "../../../services/partitionOf.ts";
import { sendSignInCodeMail } from "./sendSignInCodeMail.ts";
import { signInRealmFor } from "./signInRealmFor.ts";
import { withRealmTransaction } from "../../../services/withRealmTransaction.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Starts a passwordless sign-in (ADR G-0012 §3.3): limits sign-ins per
 * address, stores the sign-in bound to a new interaction cookie and mails
 * a 6-digit code when the address can sign in. The answer is the same
 * when it cannot, so accounts cannot be enumerated.
 */
export async function startSignIn(context: RequestContext, input: StartSignInInput): Promise<SignInOutcome> {
  const { config } = context;
  const realm = signInRealmFor(context, input.principalType);
  const email = input.email.toLowerCase();
  orThrowHttpError(
    await enforceRateLimit(context, {
      policy: "sign-in-address",
      key: `sign-in:${partitionOf(realm)}:${email}`,
      limit: config.rateLimits.signInsPerAddress,
      windowMs: config.durations.signInAddressWindow,
    }),
  );
  const interactionSecret = createOpaqueToken();
  const code = createEmailCode();
  const codeHash = await hashCode(code);
  const now = Date.now();
  const signIn = await withRealmTransaction(context, {
    realm,
    work: async (transaction) => {
      const subjectId = await findSignInSubject(context, { transaction, realm, email });
      return insertSignIn(transaction, {
        id: createUuidV7(),
        principalType: realm.kind,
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
  if (signIn.subjectId !== null) sendSignInCodeMail(context, { to: email, code });
  return { signIn, realm, interactionSecret };
}
