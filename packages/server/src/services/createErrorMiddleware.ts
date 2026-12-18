import { type Middleware, onError } from "h3";
import { createErrorHandler } from "./createErrorHandler.ts";
import type { IErrorHandlerSettings } from "../interfaces/IErrorHandlerSettings.ts";

/**
 * Creates the Nitro middleware that answers every error of the routes and
 * route middleware with the error response of `createErrorHandler`, so
 * neither h3 nor an earlier middleware sees it thrown: h3 prints a thrown
 * error it did not create, and the request metrics read the status of the
 * response. It comes after them.
 *
 * @param input - How to find the application of a request.
 * @returns The middleware.
 */
export function createErrorMiddleware(input: IErrorHandlerSettings): Middleware {
  return onError(createErrorHandler(input));
}
