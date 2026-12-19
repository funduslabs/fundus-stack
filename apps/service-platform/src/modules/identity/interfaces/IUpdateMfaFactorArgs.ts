import type { IMfaFactorChanges } from "./IMfaFactorChanges.ts";

/**
 * A change of one authenticator app.
 */
export interface IUpdateMfaFactorArgs {
  /** Id of the authenticator app. */
  readonly factorId: string;
  /** The columns to set. */
  readonly changes: IMfaFactorChanges;
}
