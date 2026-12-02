import type { ClaimReference } from "./ClaimReference.ts";

/**
 * A failed attempt to record.
 */
export interface FailureInput extends ClaimReference {
  /** Whether it was the last attempt. */
  readonly dead: boolean;
  /** When it is due again, in milliseconds from now. */
  readonly delayMs: number;
  /** Why it failed. */
  readonly error: string;
}
