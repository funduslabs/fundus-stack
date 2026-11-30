import type { NextHandler } from "../interfaces/NextHandler.ts";
import type { ServerRequestContext } from "../interfaces/ServerRequestContext.ts";
import type { DispatcherInput } from "./interfaces/DispatcherInput.ts";
import { readOperationInput } from "./readOperationInput.ts";
import { writeOperationResult } from "./writeOperationResult.ts";

/**
 * Creates the innermost step of every API request: validates the input of
 * the matched operation, calls the handler registered for its
 * `operationId` and writes the result.
 */
export function createDispatcher<TContext extends ServerRequestContext>(
  input: DispatcherInput<TContext>,
): NextHandler<TContext> {
  return async (context) => {
    const operationId = context.operation?.operationId ?? "";
    const operationInput = await readOperationInput(context, input.bodyValidationError);
    const handler = input.handlers[operationId];
    if (handler === undefined) throw new Error(`No handler for the operation ${operationId}.`);
    const result = await handler(context, operationInput);
    return writeOperationResult(context, result);
  };
}
