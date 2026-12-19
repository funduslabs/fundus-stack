import type { IRecoveryCodeSet } from "./IRecoveryCodeSet.ts";

/**
 * New recovery codes of an authenticator app.
 */
export interface IRegeneratedRecoveryCodes {
  /** The codes, counted. */
  readonly set: IRecoveryCodeSet;
  /** The codes themselves, shown once. */
  readonly recoveryCodes: readonly string[];
}
