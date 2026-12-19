/**
 * An event a product delivered to the fake platform with `POST /events`,
 * with `tenantId` taken from its credential (ADR G-0012 §5.3).
 */
export interface IReceivedPlatformEvent {
  /** The event id the fake platform assigned. */
  readonly id: string;
  /** The `Idempotency-Key`, the id of the product's outbox entry. */
  readonly idempotencyKey: string;
  /** The event type, `<slug>.<resource>.<event>`. */
  readonly type: string;
  /** The tenant of the credential. */
  readonly tenantId: string;
  /** Who caused it. */
  readonly actor: unknown;
  /** When it happened. */
  readonly occurredAt: string;
  /** Ids and a short summary. */
  readonly data: Readonly<Record<string, unknown>>;
  /** Who may see it, if set. */
  readonly audience?: readonly unknown[];
  /** The `traceparent` of the span that published it, if sent; no part of its content. */
  readonly traceparent?: string;
  /** When the fake platform received it. */
  readonly receivedAt: string;
}
