import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ISignInRealm } from "../../../interfaces/ISignInRealm.ts";
import { runRealmTransaction } from "../../../services/runRealmTransaction.ts";
import { tenantIssuerOf } from "../../../services/tenantIssuerOf.ts";
import type { ICompleteSsoSignInArgs } from "../interfaces/ICompleteSsoSignInArgs.ts";
import type { IIssuedSession } from "../interfaces/IIssuedSession.ts";
import type { IFinishSsoSignInArgs } from "../interfaces/IFinishSsoSignInArgs.ts";
import type { ISsoCallbackOutcome } from "../interfaces/ISsoCallbackOutcome.ts";
import { failSsoSignIn } from "./failSsoSignIn.ts";
import { identifyAtProvider } from "./identifyAtProvider.ts";
import { signInSsoUser } from "./signInSsoUser.ts";
import { ssoCallbackProblemOf } from "./ssoCallbackProblemOf.ts";
import { ssoFailureUrlOf } from "./ssoFailureUrlOf.ts";
import { ssoProofsOf } from "./ssoProofsOf.ts";
import { ssoRefusal } from "./ssoRefusal.ts";
import { takeSsoSignIn } from "./takeSsoSignIn.ts";

/**
 * Completes a single sign-on when the browser comes back from the identity
 * provider: takes the sign-in of the `state` once, checks the callback
 * (`ssoCallbackProblemOf`), redeems the code and verifies the ID token
 * with the PKCE verifier and `nonce` derived from the browser's
 * interaction cookie (`ssoProofsOf`, `identifyAtProvider`), and signs the
 * user in (`signInSsoUser`); then the browser goes to the return path of
 * the sign-in. Every refusal sends
 * the browser to the sign-in screen with `error=sso_failed`, whatever the
 * reason, which is only logged; a sign-in it found ends `failed`
 * (`platform.sign_in.failed`). Only a host without a tenant is `404`.
 *
 * @param context - The request.
 * @param input - The query, the interaction cookie and the provisioning.
 * @returns Where the browser goes, with the session of a completed sign-in.
 */
export async function completeSsoSignIn(
  context: IRequestContext,
  input: ICompleteSsoSignInArgs,
): Promise<IResult<ISsoCallbackOutcome, IRequestError>> {
  const tenant = context.tenant;
  if (tenant === undefined) return err(notFoundError("The callback"));
  const realm: ISignInRealm = { kind: "user", tenant };
  const signIn = await takeSsoSignIn(context, realm, input.query.state);
  if (signIn === undefined) {
    context.logger.warn("single sign-on refused", { reason: "state_unknown" });
    return ok({ location: ssoFailureUrlOf(tenant, undefined), realm });
  }
  const issued = await finishSsoSignIn(context, { tenant, realm, signIn, input });
  if (!issued.isOk) {
    await failSsoSignIn(context, { realm, signIn, refusal: issued.error });
    return ok({ location: ssoFailureUrlOf(tenant, signIn.returnTo), realm });
  }
  await applyQueuedRelationships(context, { tenantId: tenant.id });
  const location = new URL(signIn.returnTo ?? "/", tenantIssuerOf(tenant)).toString();
  return ok({ location, realm, issuedSession: issued.value });
}

/** Checks the callback, asks the provider whom it signed in and creates the session. */
async function finishSsoSignIn(
  context: IRequestContext,
  step: IFinishSsoSignInArgs,
): Promise<IResult<IIssuedSession, IRequestError>> {
  const { tenant, realm, signIn, input } = step;
  const problem = ssoCallbackProblemOf({ signIn, ...input });
  if (problem !== undefined) return err(ssoRefusal(problem));
  const { identityProviderId } = signIn;
  const { interactionSecret } = input;
  const { code = "", iss } = input.query;
  if (identityProviderId === null || interactionSecret === undefined)
    return err(ssoRefusal("sign_in_incomplete"));
  const providerSignIn = await identifyAtProvider(context, {
    tenant,
    identityProviderId,
    code,
    ...ssoProofsOf({ interactionSecret, signInId: signIn.id }),
    ...(iss === undefined ? {} : { iss }),
  });
  if (!providerSignIn.isOk) return providerSignIn;
  return runRealmTransaction(context, {
    realm,
    work: (transaction) =>
      signInSsoUser(context, {
        transaction,
        realm,
        tenant,
        signIn,
        providerSignIn: providerSignIn.value,
        ...input,
      }),
  });
}
