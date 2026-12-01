import type { RealmTransactionStep } from "./RealmTransactionStep.ts";

/**
 * A session to create for a user or operator who proved their factors.
 */
export interface CreateSessionInput extends RealmTransactionStep {
  /** The user or operator. */
  readonly subjectId: string;
  /** The address signed in with. */
  readonly email: string;
  /** Whether an authenticator or recovery code was verified. */
  readonly mfa: boolean;
}
