import type { IActor, IIdentifiedActor } from "@fundusstack/core";

/**
 * Copies an actor into a new frozen object, so a caller changing its own
 * object later cannot change who a record says requested or decided.
 */
export function snapshotActor(actor: IIdentifiedActor): IIdentifiedActor;
export function snapshotActor(actor: IActor): IActor;
export function snapshotActor(actor: IActor): IActor {
  if (actor.id === undefined) return Object.freeze({ type: actor.type });
  return Object.freeze({ type: actor.type, id: actor.id });
}
