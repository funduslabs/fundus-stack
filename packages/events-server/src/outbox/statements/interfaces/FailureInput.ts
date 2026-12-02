/**
 * A failed attempt to record.
 */
export interface FailureInput {
  /** Tenant of the message. */
  readonly tenantId: string;
  /** Id of the message. */
  readonly id: string;
  /** Whether it was the last attempt. */
  readonly dead: boolean;
  /** When it is due again, in milliseconds from now. */
  readonly delayMs: number;
  /** Why it failed. */
  readonly error: string;
}
