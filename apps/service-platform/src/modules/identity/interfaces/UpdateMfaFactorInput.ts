import type { MfaFactorChanges } from "./MfaFactorChanges.ts";

/**
 * A change of one authenticator app.
 */
export interface UpdateMfaFactorInput {
  /** Id of the authenticator app. */
  readonly factorId: string;
  /** The columns to set. */
  readonly changes: MfaFactorChanges;
}
