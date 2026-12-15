/**
 * The secret of an authenticator, for typing it in by hand.
 *
 * @param otpauthUri An `otpauth://` URI.
 * @returns Its base32 secret grouped in fours, or `undefined` if it has none.
 */
export function manualKeyOf(otpauthUri: string): string | undefined {
  try {
    const secret = new URL(otpauthUri).searchParams.get("secret");
    return secret ? (secret.match(/.{1,4}/g) ?? []).join(" ") : undefined;
  } catch {
    return undefined;
  }
}
