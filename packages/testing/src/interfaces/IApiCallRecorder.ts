import type { IRecordedCall } from "./IRecordedCall.ts";
import type { IApiOperation } from "./IApiOperation.ts";

/**
 * Records one response for the coverage gate and returns the operation the
 * request addressed, if any.
 */
export interface IApiCallRecorder {
  (input: IRecordedCall): IApiOperation | undefined;
}
