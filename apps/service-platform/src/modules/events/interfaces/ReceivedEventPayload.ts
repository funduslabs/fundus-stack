import type { Actor } from "@fundusstack/core";

/**
 * What a product delivered as an event, besides id and tenant.
 */
export interface ReceivedEventPayload {
  /** Event type, `<namespace>.…`. */
  readonly type: string;
  /** Who caused it, as the product says. */
  readonly actor: Actor;
  /** When it happened. */
  readonly occurredAt: string;
  /** Ids and a short summary. */
  readonly data: Readonly<Record<string, unknown>>;
  /** Who should see it in realtime; absent: nobody. */
  readonly audience?: readonly Readonly<Record<string, unknown>>[];
}
