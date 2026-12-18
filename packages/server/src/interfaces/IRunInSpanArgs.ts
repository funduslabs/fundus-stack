/**
 * The span {@link runInSpan} starts.
 */
export interface IRunInSpanArgs {
  /** Name of the span: low cardinality, e.g. `outbox.event` or `webhookDelivery round`; never an id. */
  readonly name: string;
  /**
   * What the span does: `internal` (default) for a round of a background
   * job, `consumer` for the handling of an event or other message,
   * `producer` for a delivery that hands an event on.
   */
  readonly kind?: "internal" | "consumer" | "producer";
  /**
   * The W3C `traceparent` the work continues, such as the one an event
   * carries: the span becomes its child and links to it (policy § 10.7 (3)).
   * Without a valid one the span starts a new trace.
   */
  readonly traceparent?: string | undefined;
  /** Attributes of the span; ids are fine here, never personal data. */
  readonly attributes?: Readonly<Record<string, string | number | boolean>>;
}
