import { type IResult, ok } from "@fundusstack/core";
import type { H3Event } from "h3";
import type { RequestError } from "../jsonApi/interfaces/RequestError.ts";
import { checkOperationResult } from "../responses/checkOperationResult.ts";
import { isOperationResult } from "../responses/isOperationResult.ts";
import { toOperationResponse } from "../responses/toOperationResponse.ts";
import { checkAcceptable } from "../validation/checkAcceptable.ts";
import type { OperationResponseInput } from "./interfaces/OperationResponseInput.ts";

/**
 * Runs the handler of an operation and writes the `OperationResult` it
 * returns as the response (media type, headers, cookies, a computed
 * `ETag`); when `validateResponses` is on, it checks the result against the
 * documented responses first. A service runs it in the last route
 * middleware, the one closest to the handler, after `Idempotency-Key`, which
 * stores the written response, and throws a failure with `toHttpError`.
 *
 * @param event - The event of the request.
 * @param next - The handler.
 * @param input - The documented responses and the application of the request.
 * @returns The response, or `not_acceptable` (`406`) when `Accept` rules out
 *   the successful response's media type, `invalid_response` (`500`) for a
 *   result that does not match the documented responses.
 */
export async function respondToOperation(
  event: H3Event,
  next: () => unknown,
  input: OperationResponseInput,
): Promise<IResult<unknown, RequestError>> {
  const acceptable = checkAcceptable({ accept: event.req.headers.get("accept"), responses: input.responses });
  if (!acceptable.isOk) return acceptable;
  const result = await next();
  if (!isOperationResult(result)) return ok(result);
  if (input.applicationOf(event).server.validateResponses) {
    const checked = checkOperationResult({ result, responses: input.responses });
    if (!checked.isOk) return checked;
  }
  return ok(toOperationResponse({ result, definition: input.responses[String(result.status)] }));
}
