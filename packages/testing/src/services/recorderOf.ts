import type { FakePlatformStepsInput } from "../interfaces/FakePlatformStepsInput.ts";
import type { ProductCallStepInput } from "../interfaces/ProductCallStepInput.ts";

/** The `recordApiCall` option of a call, if set. */
export function recorderOf(input: FakePlatformStepsInput): Pick<ProductCallStepInput, "recordApiCall"> {
  return input.recordApiCall === undefined ? {} : { recordApiCall: input.recordApiCall };
}
