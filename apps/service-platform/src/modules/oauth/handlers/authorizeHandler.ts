import type { OperationResult } from "@fundusstack/server";
import { authorize } from "../services/authorize.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { AuthorizeRequest } from "../interfaces/AuthorizeRequest.ts";

/**
 * `GET /auth/oauth/authorize`: redirects the browser to the sign-in or
 * consent screen, or back to the application with a code or an error.
 */
export async function authorizeHandler(
  context: RequestContext,
  input: AuthorizeRequest,
): Promise<OperationResult> {
  return {
    status: 302,
    headers: { location: await authorize(context, input.query), "cache-control": "no-store" },
  };
}
