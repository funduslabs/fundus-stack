import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ITenant } from "../interfaces/ITenant.ts";
import type { IRequestContext } from "../interfaces/IRequestContext.ts";

/**
 * The tenant of the request: of its JWT, or of its host for a public
 * operation or one of the authorisation server (`resolveTenant`). An
 * operator has none; the answer is then `404`.
 *
 * @param context - The request context.
 * @returns The tenant, or `not_found`.
 */
export function requestTenantOf(context: IRequestContext): IResult<ITenant, IRequestError> {
  const tenant = context.tenant;
  if (tenant === undefined) return err({ code: "not_found", detail: "This host has no organization." });
  return ok(tenant);
}
