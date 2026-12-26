import type { IActor } from "@fundusstack/platform-sdk/core";
import type { IRequestContext } from "../interfaces/IRequestContext.ts";

/**
 * The `actor` of the events a request emits: its user, service account
 * (also a service's of the installation) or operator, or `system` for a public operation.
 * The type `operator` marks an event as one about the work of operators
 * (`isOperatorEvent`), which reaches only internal subscribers.
 *
 * @param context - The request context with the principal.
 * @returns The actor of the events.
 */
export function principalActorOf(context: IRequestContext): IActor {
  const principal = context.principal;
  if (principal === undefined) return { type: "system" };
  if (principal.type === "service_account") {
    return { type: "service_account", id: principal.id };
  }
  if (principal.type === "operator") return { type: "operator", id: principal.id };
  return { type: "user", id: principal.id };
}
