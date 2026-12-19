import { constants, randomUUID, sign } from "node:crypto";
import type { ClientAssertionInput } from "./interfaces/ClientAssertionInput.ts";

/** How long a client assertion is valid, in seconds. */
const LIFETIME = 600;

/**
 * A client assertion for the Entra token endpoint: a JWT signed with the
 * client certificate (PS256), naming the certificate by its SHA-256
 * thumbprint (`x5t#S256`), as Microsoft Entra ID documents it.
 *
 * @param input - The client certificate with its private key, the client id and the token endpoint the assertion is for.
 * @returns The signed JWT, valid for ten minutes.
 */
export function createClientAssertion(input: ClientAssertionInput): string {
  const now = Math.floor(Date.now() / 1000);
  const header = {
    alg: "PS256",
    typ: "JWT",
    "x5t#S256": input.certificate.thumbprintSha256,
  };
  const claims = {
    aud: input.tokenEndpoint,
    iss: input.clientId,
    sub: input.clientId,
    jti: randomUUID(),
    iat: now,
    nbf: now,
    exp: now + LIFETIME,
  };
  const signingInput = `${encode(header)}.${encode(claims)}`;
  const signature = sign("sha256", Buffer.from(signingInput), {
    key: input.certificate.privateKey,
    padding: constants.RSA_PKCS1_PSS_PADDING,
    saltLength: constants.RSA_PSS_SALTLEN_DIGEST,
  });
  return `${signingInput}.${signature.toString("base64url")}`;
}

/** Base64url of a JSON value. */
function encode(value: unknown): string {
  return Buffer.from(JSON.stringify(value)).toString("base64url");
}
