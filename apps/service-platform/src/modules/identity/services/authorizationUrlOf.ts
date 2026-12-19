import { createHash } from "node:crypto";
import type { IAuthorizationUrlOfArgs } from "../interfaces/IAuthorizationUrlOfArgs.ts";

/**
 * The URL at the identity provider that a single sign-on sends the browser
 * to: the authorization code flow with `state`, `nonce` and the S256 PKCE
 * challenge (OpenID Connect Core 1.0 § 3.1.2.1, RFC 7636). Parameters the
 * endpoint already has are kept.
 *
 * @param input - The endpoint, the provider, the callback and the secrets of the sign-in.
 * @returns The absolute URL.
 */
export function authorizationUrlOf(input: IAuthorizationUrlOfArgs): string {
  const url = new URL(input.endpoint);
  const challenge = createHash("sha256").update(input.codeVerifier, "ascii").digest("base64url");
  const parameters = {
    response_type: "code",
    client_id: input.provider.clientId,
    redirect_uri: input.redirectUri,
    scope: input.provider.scopes.join(" "),
    state: input.state,
    nonce: input.nonce,
    code_challenge: challenge,
    code_challenge_method: "S256",
  };
  for (const [name, value] of Object.entries(parameters)) url.searchParams.set(name, value);
  return url.toString();
}
