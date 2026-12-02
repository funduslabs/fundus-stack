import { endRequestSpan } from "../telemetry/endRequestSpan.ts";
import type { MeasuredRequestInput } from "./interfaces/MeasuredRequestInput.ts";
import { readResultStatus } from "./readResultStatus.ts";
import { toFundusError } from "./toFundusError.ts";

/**
 * Runs the rest of a request and then ends its span and records its
 * duration, with the status the response will have (also of errors) and
 * the `operationId` the route described.
 */
export async function runMeasured(input: MeasuredRequestInput): Promise<unknown> {
  const end = (status: number): void =>
    endRequestSpan({
      telemetry: input.telemetry,
      requestSpan: input.requestSpan,
      status,
      operationId: input.state.operationId,
    });
  try {
    const result = await input.next();
    end(readResultStatus(result, input.event));
    return result;
  } catch (error) {
    end(toFundusError(error, input.event).status);
    throw error;
  }
}
