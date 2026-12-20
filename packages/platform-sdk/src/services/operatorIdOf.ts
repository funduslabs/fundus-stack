/**
 * The id the platform gives an operator, derived from its address, since
 * operators are configuration and have no row of their own: the `actor.id` of
 * the events an operator causes and the subject of its JWTs. A service that
 * knows the operators' addresses maps such an id back to an address with it.
 * It has the form of a UUIDv7 with the timestamp zero; the other bits come
 * from the SHA-256 of the address in lower case. Web Crypto, so it runs in
 * Node and in the browser.
 *
 * @param email - The operator's address; its case does not matter.
 * @returns The operator id.
 */
export async function operatorIdOf(email: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(email.toLowerCase()));
  const hash = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
  return `00000000-0000-7${hash.slice(0, 3)}-8${hash.slice(3, 6)}-${hash.slice(6, 18)}`;
}
