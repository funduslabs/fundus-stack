/**
 * An outbox message that runs a task of a module after the commit, with
 * the outbox's retries, e.g. one webhook delivery (`deliverWebhook`).
 */
export interface OutboxTaskPayload {
  /** Kind of the message. */
  readonly kind: "task";
  /** Name of the task, a key of `outboxConsumers.tasks`. */
  readonly task: string;
  /** What the task needs, as JSON. */
  readonly input: Readonly<Record<string, unknown>>;
}
