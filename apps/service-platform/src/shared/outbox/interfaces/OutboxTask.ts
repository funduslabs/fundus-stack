/**
 * A task message a task consumer runs.
 */
export interface OutboxTask {
  /** Tenant of the state change that queued it. */
  readonly tenantId: string;
  /** What the task needs, as queued. */
  readonly input: Readonly<Record<string, unknown>>;
  /** Attempts including this one. */
  readonly attempts: number;
}
