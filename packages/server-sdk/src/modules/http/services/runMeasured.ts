import { endRequestSpan } from "./endRequestSpan.ts";
import type { IRunMeasuredArgs } from "../interfaces/IRunMeasuredArgs.ts";
import { findRequestState } from "./findRequestState.ts";
import { readResultStatus } from "./readResultStatus.ts";
import { routeTemplateOf } from "./routeTemplateOf.ts";

/**
 * Runs the rest of a request and then ends its span and records its
 * duration, with the status the response will have (also of errors) and
 * the `operationId` and path template of the route it described. The middleware of
 * `createErrorMiddleware` comes after it, so an error reaches it as the
 * error response.
 *
 * @param input - The event, the request span, the telemetry and the function that runs the rest of the request.
 * @returns What the rest of the request returned.
 */
export async function runMeasured(input: IRunMeasuredArgs): Promise<unknown> {
  const end = (status: number): void => {
    const operationId = findRequestState(input.event)?.operationId;
    endRequestSpan({
      telemetry: input.telemetry,
      requestSpan: input.requestSpan,
      status,
      operationId,
      // Only a documented operation has a template in the OpenAPI document.
      route: operationId === undefined ? undefined : routeTemplateOf(input.event),
    });
  };
  const result = await input.next();
  end(readResultStatus(result, input.event));
  return result;
}
