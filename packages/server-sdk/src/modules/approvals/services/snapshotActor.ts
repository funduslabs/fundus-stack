import type { IActor, IIdentifiedActor } from "@fundusstack/platform-sdk/core";

/**
 * Copies an actor into a new frozen object, so a caller changing its own
 * object later cannot change who a record says requested or decided.
 *
 * @param actor - The actor with a known id.
 * @returns A frozen copy that keeps the actor's type and id.
 */
export function snapshotActor(actor: IIdentifiedActor): IIdentifiedActor;
/**
 * Copies an actor into a new frozen object, so a caller changing its own
 * object later cannot change who a record says requested or decided.
 *
 * @param actor - The actor, with or without an id.
 * @returns A frozen copy that keeps the actor's type and, when present, its id.
 */
export function snapshotActor(actor: IActor): IActor;
/**
 * Copies an actor into a new frozen object, so a caller changing its own
 * object later cannot change who a record says requested or decided.
 *
 * @param actor - The actor, with or without an id.
 * @returns A frozen copy that keeps the actor's type and, when present, its id.
 */
export function snapshotActor(actor: IActor): IActor {
  if (actor.id === undefined) return Object.freeze({ type: actor.type });
  return Object.freeze({ type: actor.type, id: actor.id });
}
