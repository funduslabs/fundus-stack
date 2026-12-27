import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "../interfaces/IRequestError.ts";
import type { ICheckOperationResultArgs } from "../interfaces/ICheckOperationResultArgs.ts";

/**
 * Checks a handler result against the documented responses: the status
 * must be documented and the body must match its schema (streams are not
 * checked). A mismatch is a `500` `invalid_response` that names the
 * problem in `log`, for the one log entry of the error handler.
 * Runs only when the server setting
 * `shouldValidateResponses` is on (the test configuration).
 *
 * @param input - The operation with its documented responses and the result the handler returned.
 * @returns Nothing when the result matches, or `invalid_response` (`500`) naming the mismatch in `log`.
 */
export function checkOperationResult(input: ICheckOperationResultArgs): IResult<void, IRequestError> {
  const { result } = input;
  const definition = input.responses[String(result.status)];
  if (definition === undefined) {
    return err({
      code: "invalid_response",
      detail: "The service produced an undocumented response.",
      log: { resultStatus: result.status },
    });
  }
  if (definition.schema === undefined || definition.eventSchema !== undefined) return ok(undefined);
  const check = definition.schema.safeParse(result.document);
  if (check.success) return ok(undefined);
  const issues = check.error.issues.map(({ code, path }) => ({ code, path: path.join(".") }));
  return err({
    code: "invalid_response",
    detail: "The service produced an invalid response.",
    log: { resultStatus: result.status, issues },
  });
}
