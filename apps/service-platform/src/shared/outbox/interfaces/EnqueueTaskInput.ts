/**
 * A task to run after the commit of a state change.
 */
export interface EnqueueTaskInput {
  /** Name of the task, a key of `outboxConsumers.tasks`. */
  readonly task: string;
  /** What the task needs, as JSON. */
  readonly input: Readonly<Record<string, unknown>>;
}
