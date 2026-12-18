import { type IResult, ok } from "@fundusstack/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server";
import { authorize } from "./authorize.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { AuthorizeRequest } from "../interfaces/AuthorizeRequest.ts";

/**
 * `GET /auth/oauth/authorize`: redirects the browser to the sign-in or
 * consent screen, or back to the application with a code or an error.
 *
 * @param context - The request.
 * @param input - The validated query.
 * @returns The redirect, or the `400` page.
 */
export async function authorizeHandler(
  context: RequestContext,
  input: AuthorizeRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const location = await authorize(context, input.query);
  if (!location.isOk) return location;
  return ok({ status: 302, headers: { location: location.value, "cache-control": "no-store" } });
}
