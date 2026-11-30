import { FundusError } from "@fundusstack/core";
import type { ServerRequestContext } from "../interfaces/ServerRequestContext.ts";
import type { OperationResult } from "./interfaces/OperationResult.ts";

/**
 * Checks a handler result against the document: the status must be
 * documented and the body must match its schema. Runs only when
 * the server setting `validateResponses` is on (the test configuration); a
 * mismatch is a `500` that names the problem in the log.
 */
export function validateResponse(context: ServerRequestContext, result: OperationResult): void {
  const operationId = context.operation?.operationId;
  const definition = context.operation?.responses[String(result.status)];
  if (definition === undefined) {
    context.logger.error("Handler returned an undocumented status", { operationId, status: result.status });
    throw new FundusError("invalid_response", "The service produced an undocumented response.", {
      status: 500,
    });
  }
  if (definition.schema === undefined || definition.eventSchema !== undefined) return;
  const check = definition.schema.safeParse(result.document);
  if (check.success) return;
  context.logger.error("Handler returned a body that does not match the document", {
    operationId,
    status: result.status,
    issues: check.error.issues,
  });
  throw new FundusError("invalid_response", "The service produced an invalid response.", { status: 500 });
}
