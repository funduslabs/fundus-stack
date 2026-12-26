import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { readBearerToken, type IRequestError } from "@fundusstack/server-sdk/http";
import type { IOperationsContext } from "../interfaces/IOperationsContext.ts";
import { usePlatformConfig } from "../clients/usePlatformConfig.ts";

/**
 * The admission of a call to a service of the operator address
 * (`platform.operatorServices`, `/api/<slug>/…` there): `404` for a slug
 * that names none, like an unknown path, then `401` unless the JWT the
 * gateway got by token exchange is an operator's for exactly that service
 * (`authenticateOperatorJwt` with `aud` the slug: no tenant's JWT, and no
 * operator JWT for the platform or another service). The answer names the
 * service's address (`base`) and the path below `/api/<slug>` with the
 * query. It checks no permission: the service does that itself.
 *
 * @param context - The request context of the admission on the operator address.
 * @param input - The slug of the service and the path below it.
 * @returns The admission answer, or why the call may not go on.
 */
export async function admitOperatorService(
  context: IOperationsContext,
  input: { readonly slug: string; readonly rest: string },
): Promise<IResult<Response, IRequestError>> {
  const service = usePlatformConfig().operatorServices.find((candidate) => candidate.slug === input.slug);
  if (service === undefined) {
    return err({ code: "not_found", detail: `No operation has the path ${context.url.pathname}.` });
  }
  const token = readBearerToken(context.request);
  const operator =
    token === undefined
      ? undefined
      : await context.httpOperations.authenticateOperatorJwt(context, { token, audience: service.slug });
  if (operator === undefined)
    return err({ code: "unauthenticated", detail: "A valid credential is required." });
  return ok(Response.json({ base: service.url, path: `${input.rest}${context.url.search}` }));
}
