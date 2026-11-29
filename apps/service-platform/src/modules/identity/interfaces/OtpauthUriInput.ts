/**
 * What an `otpauth://` URI names.
 */
export interface OtpauthUriInput {
  /** The account, its mail address. */
  readonly email: string;
  /** The base32 secret. */
  readonly secret: string;
}
