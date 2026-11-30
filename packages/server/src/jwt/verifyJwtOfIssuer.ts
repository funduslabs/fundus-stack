import { createLocalJWKSet, decodeJwt, type JSONWebKeySet, jwtVerify } from "jose";
import type { IssuerJwtInput } from "./interfaces/IssuerJwtInput.ts";
import type { JwtVerification } from "./interfaces/JwtVerification.ts";

/**
 * Verifies a JWT against the JWKS of its issuer, the way a product checks
 * a platform JWT: reads `iss` from the token, fetches the issuer's
 * authorization server metadata (`/.well-known/oauth-authorization-server`)
 * and the JWKS its `jwks_uri` names, and checks signature, issuer, expiry
 * and, when given, the audience. Never throws; a failed check is an
 * `invalid` outcome with the reason.
 */
export async function verifyJwtOfIssuer(input: IssuerJwtInput): Promise<JwtVerification> {
  const fetchJson = input.fetchJson ?? fetchJsonDocument;
  try {
    const issuer = decodeJwt(input.token).iss;
    if (issuer === undefined) return { status: "invalid", reason: "the token has no iss claim" };
    const metadata = (await fetchJson(new URL("/.well-known/oauth-authorization-server", issuer))) as {
      readonly jwks_uri?: unknown;
    };
    if (typeof metadata.jwks_uri !== "string")
      return { status: "invalid", reason: "the issuer metadata has no jwks_uri" };
    const jwks = (await fetchJson(new URL(metadata.jwks_uri))) as JSONWebKeySet;
    const { payload } = await jwtVerify(input.token, createLocalJWKSet(jwks), {
      issuer,
      ...(input.audience === undefined ? {} : { audience: input.audience }),
    });
    return { status: "valid", claims: payload };
  } catch (error) {
    return { status: "invalid", reason: error instanceof Error ? error.message : String(error) };
  }
}

/** Reads a JSON document with `fetch`; fails on a status other than `200`. */
async function fetchJsonDocument(url: URL): Promise<unknown> {
  const response = await fetch(url, { headers: { accept: "application/json, application/jwk-set+json" } });
  if (response.status !== 200) throw new Error(`${url.href} answered ${response.status}.`);
  return response.json();
}
