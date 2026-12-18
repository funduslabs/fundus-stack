import type { EventTarget } from "./EventTarget.ts";
import type { RelationshipTarget } from "./RelationshipTarget.ts";

/**
 * Where the dispatcher delivers the outbox's messages.
 */
export interface OutboxTargets<TUpdate, TFilter> {
  /** One event target per name in the outbox's `eventTargets`. */
  readonly events: Readonly<Record<string, EventTarget>>;
  /** Where relationship changes go; without it they fail and stay in the outbox. */
  readonly relationships?: RelationshipTarget<TUpdate, TFilter>;
}
