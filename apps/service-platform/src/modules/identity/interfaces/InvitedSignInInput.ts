import type { User } from "../../../interfaces/User.ts";
import type { RealmTransactionStep } from "./RealmTransactionStep.ts";

/**
 * The sign-in to create for a user who just accepted an invitation.
 */
export interface InvitedSignInInput extends RealmTransactionStep {
  /** The new user. */
  readonly user: User;
  /** Secret of the interaction cookie the browser gets. */
  readonly interactionSecret: string;
}
