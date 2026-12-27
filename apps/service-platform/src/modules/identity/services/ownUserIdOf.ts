import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";

/**
 * The id of the user whose session made the request: the operations of the
 * authorisation server for oneself (`x-fundus-permission: self`) select data
 * by `sub` alone and take no user id from the path, query or body.
 *
 * @param context - The context of the request.
 * @returns The id of the user, or `403` `forbidden` for any other caller.
 */
export function ownUserIdOf(context: IRequestContext): IResult<string, IRequestError> {
  const principal = context.principal;
  if (principal?.type !== "user" || principal.tenantId !== context.tenant?.id) {
    return err({ code: "forbidden", detail: "Only a user can do this for itself." });
  }
  return ok(principal.id);
}
