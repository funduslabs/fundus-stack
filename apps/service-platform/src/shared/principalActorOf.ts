import type { Actor } from "@fundusstack/core";
import type { RequestContext } from "./interfaces/RequestContext.ts";

/**
 * The `actor` of the events a request emits: its user or operator, or the
 * anonymous client of a public operation.
 */
export function principalActorOf(context: RequestContext): Actor {
  const principal = context.principal;
  return principal === undefined ? { type: "system", id: "anonymous" } : { type: "user", id: principal.id };
}
