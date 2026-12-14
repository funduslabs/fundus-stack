import { createId, FundusError } from "@funduslabs/core";
import { createOpaqueToken, hashToken } from "../../../shared/crypto/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { applyQueuedRelationships } from "../../../shared/outbox/index.ts";
import { acceptInvitationToken } from "../../directory/index.ts";
import type { AcceptInvitationInput } from "../interfaces/AcceptInvitationInput.ts";
import type { InvitedSignInInput } from "../interfaces/InvitedSignInInput.ts";
import type { SignInOutcome } from "../interfaces/SignInOutcome.ts";
import type { SignInRealm } from "../interfaces/SignInRealm.ts";
import { insertSignIn } from "../repositories/insertSignIn.ts";
import { completeSignIn } from "./completeSignIn.ts";
import { decideMfaStep } from "./decideMfaStep.ts";
import { signInIdPrefixes } from "./signInIdPrefixes.ts";
import { withRealmTransaction } from "./withRealmTransaction.ts";

/**
 * Accepts an invitation on its tenant host and signs the new user in
 * without an email code, since the link proves the address: the sign-in
 * is `completed` with a session, or `mfa_enrollment_required` when the
 * tenant requires MFA. The new user's relationships are written to SpiceDB
 * before the answer, so its next request is authorised. An unknown, used or
 * expired token is `422`.
 */
export async function acceptInvitation(
  context: RequestContext,
  input: AcceptInvitationInput,
): Promise<SignInOutcome> {
  const tenant = context.tenant;
  if (tenant === undefined) throw invalidToken();
  const realm: SignInRealm = { kind: "user", tenant };
  const interactionSecret = createOpaqueToken();
  const outcome = await withRealmTransaction(context, {
    realm,
    work: async (transaction) => {
      const user = await acceptInvitationToken(context, {
        transaction,
        token: input.token,
        displayName: input.displayName,
      });
      if (user === undefined) return undefined;
      return signInInvitedUser(context, { transaction, realm, user, interactionSecret });
    },
  });
  if (outcome === undefined) throw invalidToken();
  await applyQueuedRelationships(context, { tenantId: tenant.id });
  return { ...outcome, interactionSecret };
}

/** Creates the sign-in of a user who just accepted an invitation, completed unless MFA is required. */
async function signInInvitedUser(context: RequestContext, input: InvitedSignInInput): Promise<SignInOutcome> {
  const { transaction, realm, user } = input;
  const mfaStep = await decideMfaStep(context, { transaction, realm, subjectId: user.id });
  const signIn = await insertSignIn(transaction, {
    id: createId(signInIdPrefixes.user),
    principalType: "user",
    email: user.email,
    subjectId: user.id,
    status: mfaStep === "none" ? "code_sent" : mfaStep,
    attemptsRemaining: context.config.signIn.maxAttempts,
    resendsRemaining: 0,
    expiresAt: new Date(Date.now() + context.config.durations.signInCode),
    interactionHash: hashToken(input.interactionSecret),
  });
  if (mfaStep !== "none") return { signIn, realm };
  return completeSignIn(context, { transaction, realm, signIn, mfa: false });
}

/** The `422` of an invitation token that cannot be accepted. */
function invalidToken(): FundusError {
  return new FundusError("validation_failed", "The invitation is not valid.", {
    status: 422,
    details: { source: { pointer: "/data/attributes/token" } },
  });
}
