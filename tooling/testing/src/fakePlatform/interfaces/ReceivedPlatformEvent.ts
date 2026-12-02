/**
 * An event a product delivered to the fake platform with `POST /events`,
 * with `tenantId` and `source` taken from its credential (ADR G-0012 §5.3).
 */
export interface ReceivedPlatformEvent {
  /** The event id from the product's outbox. */
  readonly id: string;
  /** The event type, `<namespace>.<entity>.<verb>`. */
  readonly type: string;
  /** `fundus-<slug>`. */
  readonly source: string;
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
  /** When the fake platform received it. */
  readonly receivedAt: string;
}
