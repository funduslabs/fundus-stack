import { createLocalJWKSet, decodeJwt, type JSONWebKeySet, jwtVerify } from "jose";
import { fetchServiceJson } from "./fetchServiceJson.ts";
import type { PlatformJwtInput } from "./interfaces/PlatformJwtInput.ts";
import type { TokenVerification } from "./interfaces/TokenVerification.ts";

/**
 * Verifies a platform JWT the way a product does: reads the issuer from the
 * token, fetches the issuer's authorization server metadata and the JWKS it
 * names, and checks signature, issuer and expiry. Never throws; a failed
 * check is an `invalid` outcome with the reason.
 */
export async function verifyPlatformJwt(input: PlatformJwtInput): Promise<TokenVerification> {
  try {
    const issuer = decodeJwt(input.token).iss;
    if (issuer === undefined) return { status: "invalid", reason: "the token has no iss claim" };
    const metadata = (await fetchServiceJson({
      servicePort: input.servicePort,
      url: new URL("/.well-known/oauth-authorization-server", issuer),
    })) as { readonly jwks_uri?: unknown };
    if (typeof metadata.jwks_uri !== "string")
      return { status: "invalid", reason: "the issuer metadata has no jwks_uri" };
    const jwks = (await fetchServiceJson({
      servicePort: input.servicePort,
      url: new URL(metadata.jwks_uri),
    })) as JSONWebKeySet;
    const { payload } = await jwtVerify(input.token, createLocalJWKSet(jwks), { issuer });
    return { status: "valid", claims: payload };
  } catch (error) {
    return { status: "invalid", reason: error instanceof Error ? error.message : String(error) };
  }
}
