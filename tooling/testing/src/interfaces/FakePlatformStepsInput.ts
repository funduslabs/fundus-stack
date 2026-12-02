import type { ApiCallRecorder } from "../apiCoverage/interfaces/ApiCallRecorder.ts";

/**
 * Options of `defineFakePlatformSteps`.
 */
export interface FakePlatformStepsInput {
  /**
   * Records every call of the product for the API coverage gate, with the
   * path as the product receives it.
   */
  readonly recordApiCall?: ApiCallRecorder;
  /** How long `Then the platform received the event …` waits, in milliseconds; 10 000 by default. */
  readonly eventTimeoutMs?: number;
}
