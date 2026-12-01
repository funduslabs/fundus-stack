import type { MfaFactor } from "./MfaFactor.ts";

/**
 * A pending authenticator app with the URI of its secret, shown once.
 */
export interface CreatedMfaFactor {
  /** The app as stored. */
  readonly factor: MfaFactor;
  /** Its `otpauth://` URI. */
  readonly otpauthUri: string;
}
