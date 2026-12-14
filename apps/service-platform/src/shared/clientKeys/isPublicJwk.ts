import type { JWK } from "jose";

/** Members only a private or symmetric JWK has (RFC 7518 §6). */
const SECRET_MEMBERS = ["d", "p", "q", "dp", "dq", "qi", "oth", "k"] as const;

/**
 * Whether a value is a public RSA or EC key.
 *
 * @param value - What a client registered or published.
 * @returns `true` for a key without private parts.
 */
export function isPublicJwk(value: unknown): value is JWK {
  if (typeof value !== "object" || value === null || !("kty" in value)) return false;
  return (value.kty === "RSA" || value.kty === "EC") && SECRET_MEMBERS.every((member) => !(member in value));
}
