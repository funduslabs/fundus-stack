import type { IEventTarget } from "./IEventTarget.ts";
import type { IRelationshipTarget } from "./IRelationshipTarget.ts";

/**
 * Where the dispatcher delivers the outbox's messages.
 */
export interface IOutboxTargets<TUpdate, TFilter> {
  /** One event target per name in the outbox's `eventTargets`. */
  readonly events: Readonly<Record<string, IEventTarget>>;
  /** Where relationship changes go; without it they fail and stay in the outbox. */
  readonly relationships?: IRelationshipTarget<TUpdate, TFilter>;
}
