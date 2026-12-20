/** Most authentication methods kept of an ID token. */
const MAX_METHODS = 10;

/** An authentication method that is kept: a short token (RFC 8176 values and the like). */
const METHOD = /^[A-Za-z0-9_.:-]{1,32}$/u;

/**
 * The authentication methods an identity provider reported in the `amr`
 * claim of its ID token (RFC 8176), as the platform passes them on in its
 * own ID tokens: only from an array, only strings that are short tokens,
 * without repeats, at most 10. Anything else is dropped, so a missing or
 * unusable claim gives none.
 *
 * @param claim - The `amr` claim of the provider's ID token, of any shape.
 * @returns The methods kept, in the provider's order.
 */
export function providerAmrOf(claim: unknown): readonly string[] {
  if (!Array.isArray(claim)) return [];
  const methods = claim.filter((value): value is string => typeof value === "string" && METHOD.test(value));
  return [...new Set(methods)].slice(0, MAX_METHODS);
}
