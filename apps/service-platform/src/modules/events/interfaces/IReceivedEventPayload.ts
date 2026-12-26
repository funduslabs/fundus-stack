import type { IActor, IEventAudience } from "@fundusstack/platform-sdk/core";

/**
 * What a service delivered as an event, besides key and tenant.
 */
export interface IReceivedEventPayload {
  /** Event type, `<namespace>.…`. */
  readonly type: string;
  /** Who caused it, as the service says. */
  readonly actor: IActor;
  /** When it happened. */
  readonly occurredAt: string;
  /** Ids and a short summary. */
  readonly data: Readonly<Record<string, unknown>>;
  /** Who should see it in realtime; absent: nobody. */
  readonly audience?: readonly IEventAudience[];
}
