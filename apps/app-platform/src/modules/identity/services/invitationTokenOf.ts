/**
 * The token of an invitation link's fragment (`#token=…`).
 *
 * @param hash The fragment of the address.
 * @returns The token, `undefined` without one.
 */
export function invitationTokenOf(hash: string): string | undefined {
  const token = new URLSearchParams(hash.replace(/^#/u, "")).get("token");
  return token === null || token === "" ? undefined : token;
}
