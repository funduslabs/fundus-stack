import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";

/**
 * The id of the user who owns the local modules a request reads or writes:
 * the signed-in user of the request's tenant, taken from the credential
 * alone and never from the path, query or body. A service account or an
 * operator has no local modules (`403`).
 *
 * @param context - The request context with its principal.
 * @returns The id of the user, or the `403`.
 */
export function localModuleUserOf(context: IRequestContext): IResult<string, IRequestError> {
  const principal = context.principal;
  if (principal?.type !== "user" || principal.tenantId !== context.tenant?.id) {
    return err({ code: "forbidden", detail: "Only a user has local modules." });
  }
  return ok(principal.id);
}
