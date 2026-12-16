import { FundusError } from "@fundusstack/core";
import type { ClientAssertionInput } from "../interfaces/ClientAssertionInput.ts";

/** How long an assertion is valid, in seconds; the platform takes at most 300. */
const ASSERTION_SECONDS = 60;

/**
 * Signs a client assertion for `private_key_jwt` (RFC 7523 §3): `iss` and
 * `sub` are the service, `aud` is the token endpoint, a new `jti` every
 * time, valid one minute. The algorithm follows from the key.
 */
export async function signClientAssertion(input: ClientAssertionInput): Promise<string> {
  const { algorithm, signParams } = algorithmOf(input.privateKey);
  const now = Math.floor(Date.now() / 1000);
  const header = { alg: algorithm, typ: "JWT", ...(input.keyId === undefined ? {} : { kid: input.keyId }) };
  const payload = {
    iss: input.serviceSlug,
    sub: input.serviceSlug,
    aud: input.tokenEndpoint,
    jti: crypto.randomUUID(),
    iat: now,
    exp: now + ASSERTION_SECONDS,
  };
  const signingInput = `${base64UrlJson(header)}.${base64UrlJson(payload)}`;
  const signature = await crypto.subtle.sign(
    signParams,
    input.privateKey,
    new TextEncoder().encode(signingInput),
  );
  return `${signingInput}.${base64Url(new Uint8Array(signature))}`;
}

/** The JWS algorithm of a key and the parameters WebCrypto signs with. */
function algorithmOf(key: CryptoKey): {
  algorithm: string;
  signParams: AlgorithmIdentifier | RsaPssParams | EcdsaParams;
} {
  const algorithm: Partial<RsaHashedKeyAlgorithm & EcKeyAlgorithm> = key.algorithm;
  const { name } = key.algorithm;
  const hash = algorithm.hash?.name;
  const curve = algorithm.namedCurve;
  if (name === "RSASSA-PKCS1-v1_5" && hash === "SHA-256") return { algorithm: "RS256", signParams: name };
  if (name === "RSA-PSS" && hash === "SHA-256") {
    return { algorithm: "PS256", signParams: { name, saltLength: 32 } };
  }
  if (name === "ECDSA" && curve === "P-256") {
    return { algorithm: "ES256", signParams: { name, hash: "SHA-256" } };
  }
  throw new FundusError(
    "bad_request",
    `A ${name} key cannot sign a client assertion; use RS256, PS256 or ES256.`,
  );
}

/** A value as base64url-encoded JSON. */
function base64UrlJson(value: unknown): string {
  return base64Url(new TextEncoder().encode(JSON.stringify(value)));
}

/** Bytes as base64url without padding. */
function base64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/u, "");
}
