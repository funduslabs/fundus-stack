import { FundusError } from "@fundusstack/core";
import type { ResultCheckInput } from "./interfaces/ResultCheckInput.ts";

/**
 * Checks a handler result against the documented responses: the status
 * must be documented and the body must match its schema (streams are not
 * checked). A mismatch is a `500` `invalid_response` that names the
 * problem in the log. Runs only when the server setting
 * `validateResponses` is on (the test configuration).
 */
export function checkOperationResult(input: ResultCheckInput): void {
  const { result, operationId } = input;
  const definition = input.responses[String(result.status)];
  if (definition === undefined) {
    input.logger.error("Handler returned an undocumented status", { operationId, status: result.status });
    throw new FundusError("invalid_response", "The service produced an undocumented response.", {
      status: 500,
    });
  }
  if (definition.schema === undefined || definition.eventSchema !== undefined) return;
  const check = definition.schema.safeParse(result.document);
  if (check.success) return;
  input.logger.error("Handler returned a body that does not match the document", {
    operationId,
    status: result.status,
    issues: check.error.issues,
  });
  throw new FundusError("invalid_response", "The service produced an invalid response.", { status: 500 });
}
