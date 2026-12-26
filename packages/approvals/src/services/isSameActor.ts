import type { IActor } from "@fundusstack/platform-sdk/core";

/** Whether two actors are the same principal (same type and id; the display name does not count).
 *
 * @param left - The first actor.
 * @param right - The second actor.
 * @returns `true` when both actors have the same type and id.
 */
export function isSameActor(left: IActor, right: IActor): boolean {
  return left.type === right.type && left.id === right.id;
}
