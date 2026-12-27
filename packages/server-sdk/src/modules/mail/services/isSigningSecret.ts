/** Fewest random bytes of a signing secret. */
const MIN_SECRET_BYTES = 24;

/**
 * Whether a value is a signing secret of Standard Webhooks that the contract
 * accepts: `whsec_` and at least 24 bytes in base64.
 *
 * @param secret - The value of the configuration.
 * @returns Whether it can sign requests to the mail service.
 */
export function isSigningSecret(secret: string): boolean {
  const encoded = /^whsec_([A-Za-z0-9+/]+={0,2})$/u.exec(secret)?.[1];
  return encoded !== undefined && Buffer.from(encoded, "base64").length >= MIN_SECRET_BYTES;
}
