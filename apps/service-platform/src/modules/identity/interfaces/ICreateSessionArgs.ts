import type { IRealmTransactionStep } from "./IRealmTransactionStep.ts";

/**
 * A session to create for a user or operator who proved their factors.
 */
export interface ICreateSessionArgs extends IRealmTransactionStep {
  /** The user or operator. */
  readonly subjectId: string;
  /** The address signed in with. */
  readonly email: string;
  /** Whether an authenticator or recovery code was verified. */
  readonly hasMfa: boolean;
  /** How the subject signed in; `email_code` when absent. */
  readonly method?: "email_code" | "sso";
  /** The identity provider of a single sign-on. */
  readonly identityProviderId?: string;
  /** The authentication methods the identity provider reported for a single sign-on. */
  readonly amr?: readonly string[];
  /** The user is a break-glass account; absent for others. */
  readonly isBreakGlass?: boolean;
}
