import type { IActor } from "@fundusstack/platform-sdk/core";

/**
 * The actor of a sign-in event: the user or operator when known, otherwise
 * `system`.
 *
 * @param subjectId - The id of the user or operator signing in, `null` while unknown.
 * @returns The actor of the event.
 */
export function actorOf(subjectId: string | null): IActor {
  return subjectId === null ? { type: "system" } : { type: "user", id: subjectId };
}
