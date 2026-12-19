import type { IUser } from "../../../interfaces/IUser.ts";
import type { IRealmTransactionStep } from "./IRealmTransactionStep.ts";

/**
 * The sign-in to create for a user who just accepted an invitation.
 */
export interface ISignInInvitedUserArgs extends IRealmTransactionStep {
  /** The new user. */
  readonly user: IUser;
  /** Secret of the interaction cookie the browser gets. */
  readonly interactionSecret: string;
}
