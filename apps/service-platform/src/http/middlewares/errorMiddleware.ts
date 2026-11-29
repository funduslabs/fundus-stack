import { createErrorResponse } from "../jsonApi/createErrorResponse.ts";
import type { Middleware } from "../interfaces/Middleware.ts";

/**
 * Turns everything thrown further in into the error response of the
 * operation (JSON:API error document, or OAuth error for the OAuth endpoints).
 */
export const errorMiddleware: Middleware = async (context, next) => {
  try {
    return await next(context);
  } catch (error) {
    return createErrorResponse(context, error);
  }
};
