import type { Actor } from "@funduslabs/core";

/**
 * Copies an actor into a new frozen object, so a caller changing its own
 * object later cannot change who a record says requested or decided.
 */
export function snapshotActor(actor: Actor): Actor {
  return Object.freeze({
    type: actor.type,
    id: actor.id,
    ...(actor.displayName === undefined ? {} : { displayName: actor.displayName }),
  });
}
