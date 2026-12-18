import type { Middleware } from "h3";
import type { OperationDescription } from "../interfaces/OperationDescription.ts";
import { findRequestState } from "./findRequestState.ts";

/**
 * Creates the first route middleware of an operation: it records the
 * `operationId` (error log, request metrics, `Idempotency-Key` scope) and the
 * error format, so that every later error of the request, including those
 * of the other route middleware, is written the way the operation
 * documents it.
 */
export function describeOperation(input: OperationDescription): Middleware {
  return (event, next) => {
    const state = findRequestState(event);
    if (state !== undefined) {
      state.operationId = input.operationId;
      if (input.errorFormat !== undefined) state.errorFormat = input.errorFormat;
    }
    return next();
  };
}
