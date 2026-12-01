import type { MfaFactor } from "./MfaFactor.ts";

/**
 * An authenticator app that was just activated, with its recovery codes.
 */
export interface ActivatedMfaFactor {
  /** The app as stored, now `active`. */
  readonly factor: MfaFactor;
  /** Its new recovery codes, shown once. */
  readonly recoveryCodes: readonly string[];
}
