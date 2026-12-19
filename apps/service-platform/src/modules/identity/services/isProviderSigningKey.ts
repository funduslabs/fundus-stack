import type { JWK } from "jose";

/** Members only a private or symmetric JWK has (RFC 7518 § 6). */
const SECRET_MEMBERS = ["d", "p", "q", "dp", "dq", "qi", "oth", "k"] as const;

/** The key types of the asymmetric algorithms an ID token may be signed with. */
const KEY_TYPES = ["RSA", "EC", "OKP"] as const;

/**
 * Whether a key of an identity provider's key set can verify an ID token:
 * a public RSA, EC or OKP key that is not marked for encryption only.
 *
 * @param key - One member of `keys`.
 * @returns `true` for a public signing key.
 */
export function isProviderSigningKey(key: Readonly<Record<string, unknown>>): key is JWK {
  if (!KEY_TYPES.some((type) => type === key["kty"]) || key["use"] === "enc") return false;
  return SECRET_MEMBERS.every((member) => !(member in key));
}
