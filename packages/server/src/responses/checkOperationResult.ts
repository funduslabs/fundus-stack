import { FundusError } from "@fundusstack/core";
import type { ResultCheckInput } from "./interfaces/ResultCheckInput.ts";

/**
 * Checks a handler result against the documented responses: the status
 * must be documented and the body must match its schema (streams are not
 * checked). A mismatch is a `500` `invalid_response` that names the
 * problem in `details.log`, for the one log entry of the error handler.
 * Runs only when the server setting
 * `validateResponses` is on (the test configuration).
 */
export function checkOperationResult(input: ResultCheckInput): void {
  const { result } = input;
  const definition = input.responses[String(result.status)];
  if (definition === undefined) {
    throw new FundusError("invalid_response", "The service produced an undocumented response.", {
      status: 500,
      details: { log: { resultStatus: result.status } },
    });
  }
  if (definition.schema === undefined || definition.eventSchema !== undefined) return;
  const check = definition.schema.safeParse(result.document);
  if (check.success) return;
  const issues = check.error.issues.map(({ code, path }) => ({ code, path: path.join(".") }));
  throw new FundusError("invalid_response", "The service produced an invalid response.", {
    status: 500,
    details: { log: { resultStatus: result.status, issues } },
  });
}
