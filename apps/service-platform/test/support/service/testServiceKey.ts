import { createECDH, createHash } from "node:crypto";
import type { JWK } from "jose";

/**
 * The ES256 key pair of a test service (`private_key_jwt`), `wiki` unless
 * another is named, derived from a fixed phrase so that the configuration and the steps agree without
 * a stored secret. Test values only.
 */
export function testServiceKey(service = "wiki"): { readonly publicJwk: JWK; readonly privateJwk: JWK } {
  const scalar = createHash("sha256").update(`fundus test key of the service ${service}`, "utf8").digest();
  const curve = createECDH("prime256v1");
  curve.setPrivateKey(scalar);
  const point = curve.getPublicKey();
  const publicJwk: JWK = {
    kty: "EC",
    crv: "P-256",
    x: point.subarray(1, 33).toString("base64url"),
    y: point.subarray(33, 65).toString("base64url"),
    kid: service === "wiki" ? "client-key" : `${service}-key`,
    alg: "ES256",
  };
  return { publicJwk, privateJwk: { ...publicJwk, d: scalar.toString("base64url") } };
}
