import type { ApiCallInput } from "./ApiCallInput.ts";
import type { ApiOperation } from "./ApiOperation.ts";

/**
 * Records one response for the coverage gate and returns the operation the
 * request addressed, if any.
 */
export type ApiCallRecorder = (input: ApiCallInput) => ApiOperation | undefined;
