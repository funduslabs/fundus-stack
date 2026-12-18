import type { H3Event } from "h3";

/**
 * Answers an error of a request, or returns `undefined` to leave it to
 * Nitro's own handler.
 */
export interface IErrorHandler {
  (error: unknown, event: H3Event): Response | undefined;
}
