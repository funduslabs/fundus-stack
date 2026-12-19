import type { IConsent } from "./IConsent.ts";

/**
 * A user's consents to an application before and after a decision.
 */
export interface IConsentEventOfArgs {
  /** Before. */
  readonly before: readonly IConsent[];
  /** After. */
  readonly after: readonly IConsent[];
}
