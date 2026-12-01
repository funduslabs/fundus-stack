import { notFoundError } from "../../../shared/authorization/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { UserIdInput } from "../interfaces/UserIdInput.ts";

/**
 * Throws `404` unless the request's principal is the user of the path:
 * users manage their own authenticator apps only (`self`, session only).
 * Another user's id looks like a missing one.
 */
export function assertOwnUser(context: RequestContext, input: UserIdInput): void {
  const principal = context.principal;
  const own =
    principal?.type === "user" && principal.id === input.userId && principal.tenantId === context.tenant?.id;
  if (!own) throw notFoundError("The user");
}
