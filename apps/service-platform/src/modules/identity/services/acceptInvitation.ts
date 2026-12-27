import { createUuidV7, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { createOpaqueToken } from "../../../services/createOpaqueToken.ts";
import { hashToken } from "../../../services/hashToken.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import type { IAcceptInvitationArgs } from "../interfaces/IAcceptInvitationArgs.ts";
import type { ISignInInvitedUserArgs } from "../interfaces/ISignInInvitedUserArgs.ts";
import type { ISignInOutcome } from "../interfaces/ISignInOutcome.ts";
import type { ISignInRealm } from "../../../interfaces/ISignInRealm.ts";
import { insertSignIn } from "../repositories/insertSignIn.ts";
import { completeSignIn } from "./completeSignIn.ts";
import { decideMfaStep } from "./decideMfaStep.ts";
import { runRealmTransaction } from "../../../services/runRealmTransaction.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/** The `422` of an invitation token that cannot be accepted. */
const INVALID_TOKEN: IRequestError = {
  code: "validation_failed",
  detail: "The invitation is not valid.",
  source: { pointer: "/data/attributes/token" },
} as const;

/**
 * Accepts an invitation on its tenant host and signs the new user in
 * without an email code, since the link proves the address: the sign-in
 * is `completed` with a session, or `mfa_enrollment_required` when the
 * tenant requires MFA. The new user's relationships are written to SpiceDB
 * before the answer, so its next request is authorised. An unknown, used or
 * expired token is `422`.
 *
 * @param context - The context of the request.
 * @param input - The token, the chosen name and directory's acceptance of the token.
 * @returns The sign-in of the new user, or why the invitation was refused.
 */
export async function acceptInvitation(
  context: IRequestContext,
  input: IAcceptInvitationArgs,
): Promise<IResult<ISignInOutcome, IRequestError>> {
  const tenant = context.tenant;
  if (tenant === undefined) return err(INVALID_TOKEN);
  const realm: ISignInRealm = { kind: "user", tenant };
  const interactionSecret = createOpaqueToken();
  const outcome = await runRealmTransaction(context, {
    realm,
    work: async (transaction): Promise<IResult<ISignInOutcome | undefined, IRequestError>> => {
      const user = await input.acceptInvitationToken(context, {
        transaction,
        token: input.token,
        displayName: input.displayName,
      });
      if (!user.isOk) return user;
      if (user.value === undefined) return ok(undefined);
      return signInInvitedUser(context, { transaction, realm, user: user.value, interactionSecret });
    },
  });
  if (!outcome.isOk) return outcome;
  if (outcome.value === undefined) return err(INVALID_TOKEN);
  await applyQueuedRelationships(context, { tenantId: tenant.id });
  return ok({ ...outcome.value, interactionSecret });
}

/** Creates the sign-in of a user who just accepted an invitation, completed unless MFA is required. */
async function signInInvitedUser(
  context: IRequestContext,
  input: ISignInInvitedUserArgs,
): Promise<IResult<ISignInOutcome, IRequestError>> {
  const { transaction, realm, user } = input;
  const mfaStep = await decideMfaStep(context, { transaction, realm, subjectId: user.id });
  const signIn = await insertSignIn(transaction, {
    id: createUuidV7(),
    principalType: "user",
    email: user.email,
    subjectId: user.id,
    status: mfaStep === "none" ? "code_sent" : mfaStep,
    attemptsRemaining: usePlatformConfig().signIn.maxAttempts,
    resendsRemaining: 0,
    expiresAt: new Date(Date.now() + usePlatformConfig().durations.signInCode),
    interactionHash: hashToken(input.interactionSecret),
  });
  if (!signIn.isOk) return signIn;
  if (mfaStep !== "none") return ok({ signIn: signIn.value, realm });
  return completeSignIn(context, { transaction, realm, signIn: signIn.value, hasMfa: false });
}
