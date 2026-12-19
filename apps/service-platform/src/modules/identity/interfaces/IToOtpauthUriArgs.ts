/**
 * What an `otpauth://` URI names.
 */
export interface IToOtpauthUriArgs {
  /** The account, its mail address. */
  readonly email: string;
  /** The base32 secret. */
  readonly secret: string;
}
