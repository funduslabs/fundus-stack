import type { Consent } from "./Consent.ts";

/**
 * A user's consents to an application before and after a decision.
 */
export interface ConsentChangeInput {
  /** Before. */
  readonly before: readonly Consent[];
  /** After. */
  readonly after: readonly Consent[];
}
