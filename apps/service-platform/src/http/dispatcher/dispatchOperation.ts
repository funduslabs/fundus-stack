import { operationHandlers } from "../../operationHandlers.ts";
import type { RequestContext } from "../../shared/interfaces/RequestContext.ts";
import type { ValidatedHandler } from "./interfaces/ValidatedHandler.ts";
import { readOperationInput } from "./readOperationInput.ts";
import { writeOperationResult } from "./writeOperationResult.ts";

/**
 * The innermost step of every API request: validates the input of the
 * matched operation, calls the handler registered for its `operationId` and
 * writes the result.
 */
export async function dispatchOperation(context: RequestContext): Promise<Response> {
  const operationId = context.operation?.operationId;
  const handler = operationHandlers[operationId as keyof typeof operationHandlers] as ValidatedHandler;
  const input = await readOperationInput(context);
  const result = await handler(context, input);
  return writeOperationResult(context, result);
}
