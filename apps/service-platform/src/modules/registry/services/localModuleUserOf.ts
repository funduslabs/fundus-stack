import { FundusError } from "@fundusstack/core";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";

/**
 * The id of the user who owns the local modules a request reads or writes:
 * the signed-in user of the request's tenant, taken from the credential
 * alone and never from the path, query or body. A service account or an
 * operator has no local modules (`403`).
 */
export function localModuleUserOf(context: RequestContext): string {
  const principal = context.principal;
  if (principal?.type !== "user" || principal.tenantId !== context.tenant?.id) {
    throw new FundusError("forbidden", "Only a user has local modules.", { status: 403 });
  }
  return principal.id;
}
