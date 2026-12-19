/**
 * Whether one operation a step called wrote one of its
 * declared events to the outbox, as the scenario hook records it.
 */
export interface IOutboxEventCheck {
  /** The operation. */
  readonly operationId: string;
  /** Its `x-fundus-events`. */
  readonly declared: readonly string[];
  /** The declared event types the outbox received during the scenario. */
  readonly written: readonly string[];
}
