import { createErrorResponse } from "../jsonApi/createErrorResponse.ts";
import type { NextHandler } from "../interfaces/NextHandler.ts";
import type { ServerRequestContext } from "../interfaces/ServerRequestContext.ts";

/**
 * Turns everything thrown further in into the error response of the
 * operation (JSON:API error document, or OAuth error for the OAuth endpoints).
 */
export async function errorMiddleware<TContext extends ServerRequestContext>(
  context: TContext,
  next: NextHandler<TContext>,
): Promise<Response> {
  try {
    return await next(context);
  } catch (error) {
    return createErrorResponse(context, error);
  }
}
