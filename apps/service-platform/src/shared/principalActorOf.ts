import type { Actor } from "@fundusstack/core";
import type { RequestContext } from "./interfaces/RequestContext.ts";

/**
 * The `actor` of the events a request emits: its user, service account
 * (also a service's of the installation) or operator, or `system` for a public operation.
 * Operators keep the type `user` of the events they caused so far.
 */
export function principalActorOf(context: RequestContext): Actor {
  const principal = context.principal;
  if (principal === undefined) return { type: "system" };
  if (principal.type === "service_account") {
    return { type: "service_account", id: principal.id };
  }
  return { type: "user", id: principal.id };
}
