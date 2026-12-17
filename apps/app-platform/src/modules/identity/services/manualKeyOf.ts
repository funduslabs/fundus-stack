/**
 * The secret of a new authenticator app, for typing it in instead of scanning the QR code.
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
