import { FundusError } from "@fundusstack/core";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";

/**
 * The id of the user whose session made the request: the operations of the
 * authorisation server for oneself (`x-fundus-permission: self`) select data
 * by `sub` alone and take no user id from the path, query or body.
 */
export function ownUserIdOf(context: RequestContext): string {
  const principal = context.principal;
  if (principal?.type !== "user" || principal.tenantId !== context.tenant?.id) {
    throw new FundusError("forbidden", "Only a user can do this for itself.", { status: 403 });
  }
  return principal.id;
}
