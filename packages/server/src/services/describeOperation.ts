import type { H3EventContext, Middleware } from "h3";
import type { IRequestState } from "../interfaces/IRequestState.ts";
import type { IOperationDescription } from "../interfaces/IOperationDescription.ts";
import { findRequestState } from "./findRequestState.ts";
import { REQUEST_STATE_KEY } from "../constants/REQUEST_STATE_KEY.ts";

/**
 * Creates the first route middleware of an operation: it records the
 * `operationId` (error log, request metrics, `Idempotency-Key` scope), the
 * limit of the request body and the error format, so that every later error of the request, including those
 * of the other route middleware, is written the way the operation
 * documents it.
 *
 * @param input - The `operationId`, the error format and the body limit of the operation.
 * @returns The middleware that stores them in the context of the request.
 */
export function describeOperation(input: IOperationDescription): Middleware {
  return (event, next) => {
    const state = findRequestState(event);
    if (state !== undefined) {
      const errorFormat = input.errorFormat ?? state.errorFormat;
      const described: IRequestState = {
        ...state,
        operationId: input.operationId,
        ...(errorFormat === undefined ? {} : { errorFormat }),
        ...(input.maxBodyBytes === undefined ? {} : { maxBodyBytes: input.maxBodyBytes }),
      };
      // h3 keeps the data of a request in the context of its event, which it hands out to be written.
      Object.assign(event.context, { [REQUEST_STATE_KEY]: described } satisfies H3EventContext);
    }
    return next();
  };
}
