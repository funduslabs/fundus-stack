import type { IMfaFactor } from "./IMfaFactor.ts";

/**
 * A pending authenticator app with the URI of its secret, shown once.
 */
export interface ICreatedMfaFactor {
  /** The app as stored. */
  readonly factor: IMfaFactor;
  /** Its `otpauth://` URI. */
  readonly otpauthUri: string;
}
