import type { IApiCallRecorder } from "./IApiCallRecorder.ts";

/**
 * Options of `defineFakePlatformSteps`.
 */
export interface IFakePlatformSteps {
  /**
   * Records every call of the product for the API coverage gate, with the
   * path as the product receives it.
   */
  readonly recordApiCall?: IApiCallRecorder;
  /** How long `Then the platform received the event …` waits, in milliseconds; 10 000 by default. */
  readonly eventTimeoutMs?: number;
}
