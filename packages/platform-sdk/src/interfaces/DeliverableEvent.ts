import type { Actor, FundusEvent } from "@fundusstack/core";

/**
 * An outbox event the platform accepts (`POST /events`): object `data`
 * and an actor of a type the platform knows (not the legacy `service`).
 */
export type DeliverableEvent = FundusEvent<string, Readonly<Record<string, unknown>>> & {
  /** Who caused the event; only `type` and `id` are delivered. */
  readonly actor: Actor & { readonly type: Exclude<Actor["type"], "service"> };
};
