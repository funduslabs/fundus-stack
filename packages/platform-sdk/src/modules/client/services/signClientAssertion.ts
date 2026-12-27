import type { IApiError } from "../../api/interfaces/IApiError.ts";
import { attempt } from "../../core/services/attempt.ts";
import { err } from "../../core/services/err.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { ok } from "../../core/services/ok.ts";
import { platformError } from "../errors/platformError.ts";
import type { ISignClientAssertionArgs } from "../interfaces/ISignClientAssertionArgs.ts";

/** How long an assertion is valid, in seconds; the platform takes at most 300. */
const ASSERTION_SECONDS = 60;

/**
 * Signs an assertion (RFC 7523 §3): `iss` is the service, `aud` the token
 * endpoint, a new `jti` every time, valid one minute. For
 * `private_key_jwt` the service is also `sub`; for the jwt-bearer grant
 * `sub` is the user and `tenantId` the user's tenant. The algorithm follows
 * from the key.
 *
 * @param input - The service, token endpoint, private key, key id and, for a grant, the user and tenant.
 * @returns The assertion, or `bad_request` for a key of another algorithm and
 *   `internal` when signing fails.
 */
export async function signClientAssertion(
  input: ISignClientAssertionArgs,
): Promise<IResult<string, IApiError>> {
  const signing = algorithmOf(input.privateKey);
  if (!signing.isOk) return signing;
  const { algorithm, signParams } = signing.value;
  const now = Math.floor(Date.now() / 1000);
  const header = { alg: algorithm, typ: "JWT", ...(input.keyId === undefined ? {} : { kid: input.keyId }) };
  const payload = {
    iss: input.serviceSlug,
    sub: input.subject ?? input.serviceSlug,
    ...(input.tenantId === undefined ? {} : { tenantId: input.tenantId }),
    aud: input.tokenEndpoint,
    jti: crypto.randomUUID(),
    iat: now,
    exp: now + ASSERTION_SECONDS,
  };
  const signingInput = `${base64UrlJson(header)}.${base64UrlJson(payload)}`;
  const signature = await attempt(() =>
    crypto.subtle.sign(signParams, input.privateKey, new TextEncoder().encode(signingInput)),
  );
  if (!signature.isOk)
    return err({
      ...platformError("internal", "The assertion cannot be signed."),
      cause: signature.error,
    });
  return ok(`${signingInput}.${base64Url(new Uint8Array(signature.value))}`);
}

/** The JWS algorithm of a key and the parameters WebCrypto signs with. */
function algorithmOf(
  key: CryptoKey,
): IResult<{ algorithm: string; signParams: AlgorithmIdentifier | RsaPssParams | EcdsaParams }, IApiError> {
  const algorithm: Partial<RsaHashedKeyAlgorithm & EcKeyAlgorithm> = key.algorithm;
  const { name } = key.algorithm;
  const hash = algorithm.hash?.name;
  const curve = algorithm.namedCurve;
  if (name === "RSASSA-PKCS1-v1_5" && hash === "SHA-256") return ok({ algorithm: "RS256", signParams: name });
  if (name === "RSA-PSS" && hash === "SHA-256") {
    return ok({ algorithm: "PS256", signParams: { name, saltLength: 32 } });
  }
  if (name === "ECDSA" && curve === "P-256") {
    return ok({ algorithm: "ES256", signParams: { name, hash: "SHA-256" } });
  }
  return err(
    platformError("bad_request", `A ${name} key cannot sign a client assertion; use RS256, PS256 or ES256.`),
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
