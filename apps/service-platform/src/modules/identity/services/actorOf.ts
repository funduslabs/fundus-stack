import type { IActor } from "@fundusstack/core";

/**
 * The actor of a sign-in event: the user or operator when known, otherwise
 * `system`.
 */
export function actorOf(subjectId: string | null): IActor {
  return subjectId === null ? { type: "system" } : { type: "user", id: subjectId };
}
