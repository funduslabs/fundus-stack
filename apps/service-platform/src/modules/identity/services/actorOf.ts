import type { Actor } from "@fundusstack/core";

/**
 * The actor of a sign-in event: the user or operator when known, otherwise
 * the anonymous client.
 */
export function actorOf(subjectId: string | null): Actor {
  return subjectId === null ? { type: "system", id: "anonymous" } : { type: "user", id: subjectId };
}
