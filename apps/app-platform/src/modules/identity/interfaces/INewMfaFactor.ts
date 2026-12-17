/** An authenticator app just added, not yet confirmed. */
export interface INewMfaFactor {
  /** The app's id, for confirming it. */
  readonly id: string;
  /** The name the user gave it. */
  readonly name: string;
  /** The `otpauth://` URI with the secret, shown once as a QR code. */
  readonly otpauthUri: string;
}
