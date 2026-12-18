import type { IClaimReference } from "./IClaimReference.ts";

/**
 * A failed attempt to record.
 */
export interface IMarkFailedStatementArgs extends IClaimReference {
  /** Whether it was the last attempt. */
  readonly isDead: boolean;
  /** When it is due again, in milliseconds from now. */
  readonly delayMs: number;
  /** Why it failed: the error's name and code, never its message. */
  readonly error: string;
}
