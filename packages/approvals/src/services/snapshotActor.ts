import type { IActor } from "@fundusstack/core";

/**
 * Copies an actor into a new frozen object, so a caller changing its own
 * object later cannot change who a record says requested or decided.
 */
export function snapshotActor<TActor extends IActor>(actor: TActor): TActor {
  return Object.freeze({
    type: actor.type,
    ...(actor.id === undefined ? {} : { id: actor.id }),
  }) as TActor;
}
