import type { Actor } from "@fundusstack/core";

/**
 * The actor of a sign-in event: the user or operator when known, otherwise
 * `system`.
 */
export function actorOf(subjectId: string | null): Actor {
  return subjectId === null ? { type: "system" } : { type: "user", id: subjectId };
}
