import type { RecoveryCodeSet } from "./RecoveryCodeSet.ts";

/**
 * New recovery codes of an authenticator app.
 */
export interface RegeneratedRecoveryCodes {
  /** The codes, counted. */
  readonly set: RecoveryCodeSet;
  /** The codes themselves, shown once. */
  readonly recoveryCodes: readonly string[];
}
