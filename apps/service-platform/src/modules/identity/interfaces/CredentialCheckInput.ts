import type { Principal } from "../../../interfaces/Principal.ts";

/**
 * A principal whose credential is checked again, and when.
 */
export interface CredentialCheckInput {
  /** The principal as it authenticated. */
  readonly principal: Principal;
  /** The time the credential must still be open at. */
  readonly at: Date;
}
