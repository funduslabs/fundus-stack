import type { Actor } from "@fundusstack/core";
import type { RequestContext } from "./interfaces/RequestContext.ts";

/**
 * The `actor` of the events a request emits: its user, service account,
 * product or operator, or the anonymous client of a public operation.
 * Operators keep the type `user` of the events they caused so far.
 */
export function principalActorOf(context: RequestContext): Actor {
  const principal = context.principal;
  if (principal === undefined) return { type: "system", id: "anonymous" };
  if (principal.type === "service_account" || principal.type === "product") {
    return { type: principal.type, id: principal.id };
  }
  return { type: "user", id: principal.id };
}
