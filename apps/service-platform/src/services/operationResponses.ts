import { respondToOperation, type IResponseDefinition, toHttpError } from "@fundusstack/server-sdk/http";
import type { Middleware } from "nitro/h3";
import { useServerApplication } from "../clients/useServerApplication.ts";

/**
 * The last route middleware of every operation: `406` when `Accept` rules
 * out the successful response, then the handler's `IOperationResult`
 * written as the response (media type, headers, cookies, `ETag`),
 * validated against `responses` when `http.shouldValidateResponses` is on (the
 * test configuration). `responses` repeats the successful responses of
 * `defineRouteMeta` with their zod schemas.
 *
 * @param responses - The successful responses by status code, with their schemas.
 * @returns The route middleware.
 */
export function operationResponses(responses: Readonly<Record<string, IResponseDefinition>>): Middleware {
  return async (event, next) => {
    const result = await respondToOperation(event, next, {
      responses,
      applicationOf: () => useServerApplication(),
    });
    if (!result.isOk) return toHttpError(result.error);
    return result.value;
  };
}
