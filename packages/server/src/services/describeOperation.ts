import type { Middleware } from "h3";
import type { IOperationDescription } from "../interfaces/IOperationDescription.ts";
import { findRequestState } from "./findRequestState.ts";
import { REQUEST_STATE_KEY } from "../constants/REQUEST_STATE_KEY.ts";

/**
 * Creates the first route middleware of an operation: it records the
 * `operationId` (error log, request metrics, `Idempotency-Key` scope) and the
 * error format, so that every later error of the request, including those
 * of the other route middleware, is written the way the operation
 * documents it.
 */
export function describeOperation(input: IOperationDescription): Middleware {
  return (event, next) => {
    const state = findRequestState(event);
    if (state !== undefined) {
      const errorFormat = input.errorFormat ?? state.errorFormat;
      event.context[REQUEST_STATE_KEY] = {
        ...state,
        operationId: input.operationId,
        ...(errorFormat === undefined ? {} : { errorFormat }),
      };
    }
    return next();
  };
}
