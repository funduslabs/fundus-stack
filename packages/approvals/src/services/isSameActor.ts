import type { IActor } from "@fundusstack/core";

/** Whether two actors are the same principal (same type and id; the display name does not count). */
export function isSameActor(left: IActor, right: IActor): boolean {
  return left.type === right.type && left.id === right.id;
}
