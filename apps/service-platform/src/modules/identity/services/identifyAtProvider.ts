import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IIdentifyAtProviderArgs } from "../interfaces/IIdentifyAtProviderArgs.ts";
import type { IProviderSignIn } from "../interfaces/IProviderSignIn.ts";
import { clientSecretOf } from "./clientSecretOf.ts";
import { providerKeysOf } from "./providerKeysOf.ts";
import { providerMetadataOf } from "./providerMetadataOf.ts";
import { readActiveIdentityProvider } from "./readActiveIdentityProvider.ts";
import { redeemProviderCode } from "./redeemProviderCode.ts";
import { ssoCallbackUriOf } from "./ssoCallbackUriOf.ts";
import { ssoRefusal } from "./ssoRefusal.ts";
import { verifyProviderIdToken } from "./verifyProviderIdToken.ts";

/**
 * Finds out whom an identity provider signed in: the provider must still
 * be active and, if the callback names an `iss`, be that issuer; the code
 * is redeemed with the PKCE verifier and the client secret
 * (`redeemProviderCode`), and the ID token verified
 * (`verifyProviderIdToken`). Every step goes through the way out.
 *
 * @param context - The request.
 * @param input - The tenant, the provider, the code and the secrets of the sign-in.
 * @returns The provider and the identity, or why the sign-in is refused.
 */
export async function identifyAtProvider(
  context: IRequestContext,
  input: IIdentifyAtProviderArgs,
): Promise<IResult<IProviderSignIn, IRequestError>> {
  const { tenant } = input;
  const provider = await readActiveIdentityProvider(context, tenant, input.identityProviderId);
  if (!provider.isOk) return err(ssoRefusal("provider_not_active"));
  const { issuer, clientId } = provider.value;
  if (input.iss !== undefined && input.iss !== issuer) return err(ssoRefusal("iss_mismatch"));
  const entry = await providerMetadataOf({ tenant, issuer });
  if (!entry.isOk) return entry;
  const clientSecret = await clientSecretOf(tenant, provider.value);
  if (!clientSecret.isOk) return clientSecret;
  const { metadata } = entry.value;
  const tokens = await redeemProviderCode({
    tenant,
    metadata,
    clientId,
    clientSecret: clientSecret.value,
    code: input.code,
    codeVerifier: input.codeVerifier,
    redirectUri: ssoCallbackUriOf(tenant),
  });
  if (!tokens.isOk) return tokens;
  const identity = await verifyProviderIdToken({
    ...tokens.value,
    keys: providerKeysOf(context, { tenant, issuer, entry: entry.value }),
    issuer,
    clientId,
    nonce: input.nonce,
    ...(metadata.id_token_signing_alg_values_supported === undefined
      ? {}
      : { supportedAlgorithms: metadata.id_token_signing_alg_values_supported }),
  });
  return identity.isOk
    ? ok({ provider: provider.value, identity: identity.value })
    : err(ssoRefusal(identity.error));
}
