import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ISignInRealm } from "../../../interfaces/ISignInRealm.ts";
import { createOpaqueToken } from "../../../services/createOpaqueToken.ts";
import { runRealmTransaction } from "../../../services/runRealmTransaction.ts";
import type { ISignInOutcome } from "../interfaces/ISignInOutcome.ts";
import type { IStartSsoSignInArgs } from "../interfaces/IStartSsoSignInArgs.ts";
import { authorizationUrlOf } from "./authorizationUrlOf.ts";
import { insertSsoSignIn } from "./insertSsoSignIn.ts";
import { isReturnPath } from "./isReturnPath.ts";
import { providerMetadataOf } from "./providerMetadataOf.ts";
import { readActiveIdentityProvider } from "./readActiveIdentityProvider.ts";
import { ssoCallbackUriOf } from "./ssoCallbackUriOf.ts";
import { ssoProofsOf } from "./ssoProofsOf.ts";

/** The `422` of single sign-on where no organization is served. */
const NOT_FOR_OPERATORS: IRequestError = {
  code: "validation_failed",
  detail: "Single sign-on is offered only at the address of an organization.",
  source: { pointer: "/data/attributes/method" },
} as const;

/** The `422` of a `returnTo` that leaves the tenant's origin or returns to the sign-in. */
const RETURN_TO_INVALID: IRequestError = {
  code: "validation_failed",
  detail: "returnTo must be a path of this origin other than the sign-in screen.",
  source: { pointer: "/data/attributes/returnTo" },
} as const;

/**
 * Starts a single sign-on with an active identity provider of the tenant
 * (`404` otherwise; `502` `oauth_discovery_failed` when its discovery
 * document cannot be used): stores the sign-in in `sso_pending`
 * (`insertSsoSignIn`), bound to a new interaction cookie, with a new
 * `state` of 256 random bits, and returns the authorization request at the
 * provider that the browser is sent to, with the `nonce` and PKCE
 * challenge derived from the cookie's secret and the sign-in
 * (`ssoProofsOf`).
 *
 * @param context - The context of the request.
 * @param input - The provider and where the browser goes afterwards.
 * @returns The new sign-in with the interaction secret and the redirect, or why it was refused.
 */
export async function startSsoSignIn(
  context: IRequestContext,
  input: IStartSsoSignInArgs,
): Promise<IResult<ISignInOutcome, IRequestError>> {
  const tenant = context.tenant;
  if (tenant === undefined) return err(NOT_FOR_OPERATORS);
  if (input.returnTo !== undefined && !isReturnPath(input.returnTo)) return err(RETURN_TO_INVALID);
  const provider = await readActiveIdentityProvider(context, tenant, input.identityProviderId);
  if (!provider.isOk) return provider;
  const entry = await providerMetadataOf({ tenant, issuer: provider.value.issuer });
  if (!entry.isOk) return entry;
  const realm: ISignInRealm = { kind: "user", tenant };
  const secrets = {
    state: createOpaqueToken(),
    interactionSecret: createOpaqueToken(),
  };
  const signIn = await runRealmTransaction(context, {
    realm,
    work: (transaction) =>
      insertSsoSignIn(transaction, {
        identityProviderId: provider.value.id,
        ...(input.returnTo === undefined ? {} : { returnTo: input.returnTo }),
        secrets,
      }),
  });
  if (!signIn.isOk) return signIn;
  const redirectUri = authorizationUrlOf({
    endpoint: entry.value.metadata.authorization_endpoint,
    provider: provider.value,
    redirectUri: ssoCallbackUriOf(tenant),
    state: secrets.state,
    ...ssoProofsOf({ interactionSecret: secrets.interactionSecret, signInId: signIn.value.id }),
  });
  return ok({ signIn: signIn.value, realm, interactionSecret: secrets.interactionSecret, redirectUri });
}
