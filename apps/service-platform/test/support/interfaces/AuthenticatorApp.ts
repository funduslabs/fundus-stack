/**
 * An authenticator app a test principal enrolled: its secret, the last
 * time step it used (the service refuses a step twice) and its unused
 * recovery codes.
 */
export interface AuthenticatorApp {
  /** The base32 TOTP secret. */
  readonly secret: string;
  /** Time step counter of the last code sent; `-1` before the first. */
  lastCounter: number;
  /** Recovery codes not used yet. */
  readonly recoveryCodes: string[];
}
