import type { UserFactorInput } from "./UserFactorInput.ts";

/**
 * The first code of a pending authenticator app of the user of the path.
 */
export interface VerifyUserMfaFactorInput extends UserFactorInput {
  /** The six-digit code. */
  readonly code: string;
}
