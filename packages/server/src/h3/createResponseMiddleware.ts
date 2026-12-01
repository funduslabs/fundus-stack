import type { Middleware } from "h3";
import { checkOperationResult } from "../responses/checkOperationResult.ts";
import { isOperationResult } from "../responses/isOperationResult.ts";
import { toOperationResponse } from "../responses/toOperationResponse.ts";
import { assertAcceptable } from "../validation/assertAcceptable.ts";
import type { ResponseMiddlewareInput } from "./interfaces/ResponseMiddlewareInput.ts";
import { readRequestState } from "./readRequestState.ts";

/**
 * Creates the last route middleware of an operation, the one closest to
 * the handler: `406` `not_acceptable` when `Accept` rules out the
 * successful response's media type; then it writes the
 * `OperationResult` the handler returns as the response (media type,
 * headers, cookies, a computed `ETag`) and, when `validateResponses` is on,
 * checks it against the documented responses first (`500` on a mismatch).
 * Comes after `Idempotency-Key`, which stores the written response.
 */
export function createResponseMiddleware(input: ResponseMiddlewareInput): Middleware {
  return async (event, next) => {
    assertAcceptable({ accept: event.req.headers.get("accept"), responses: input.responses });
    const result = await next();
    if (!isOperationResult(result)) return result;
    if (input.applicationOf(event).server.validateResponses) {
      const state = readRequestState(event);
      checkOperationResult({
        result,
        responses: input.responses,
        logger: state.fields.logger,
        operationId: state.operationId,
      });
    }
    return toOperationResponse({ result, definition: input.responses[String(result.status)] });
  };
}
