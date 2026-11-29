import type { User } from "../../directory/index.ts";

/**
 * The calling user and whether it has an active authenticator app.
 */
export interface MeOutcome {
  /** The user. */
  readonly user: User;
  /** Whether it has an active authenticator app. */
  readonly mfaEnabled: boolean;
}
