import type { IMfaFactor } from "./IMfaFactor.ts";

/**
 * An authenticator app that was just activated, with its recovery codes.
 */
export interface IActivatedMfaFactor {
  /** The app as stored, now `active`. */
  readonly factor: IMfaFactor;
  /** Its new recovery codes, shown once. */
  readonly recoveryCodes: readonly string[];
}
