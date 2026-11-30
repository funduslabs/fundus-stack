import type { Actor } from "@fundusstack/core";
import type { RequestContext } from "./interfaces/RequestContext.ts";

/**
 * The `actor` of the events a request emits: its user, service account or
 * operator, or the anonymous client of a public operation.
 */
export function principalActorOf(context: RequestContext): Actor {
  const principal = context.principal;
  if (principal === undefined) return { type: "system", id: "anonymous" };
  return { type: principal.type === "service_account" ? "service_account" : "user", id: principal.id };
}
