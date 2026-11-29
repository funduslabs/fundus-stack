/**
 * The base32 secret of an `otpauth://totp/…` URI.
 */
export function secretOfOtpauthUri(uri: string): string {
  const secret = new URL(uri).searchParams.get("secret");
  if (secret === null) throw new Error(`${uri} has no secret.`);
  return secret;
}
