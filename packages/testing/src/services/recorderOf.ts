import type { IFakePlatformSteps } from "../interfaces/IFakePlatformSteps.ts";
import type { ICallProductArgs } from "../interfaces/ICallProductArgs.ts";

/** The `recordApiCall` option of a call, if set. */
export function recorderOf(input: IFakePlatformSteps): Pick<ICallProductArgs, "recordApiCall"> {
  return input.recordApiCall === undefined ? {} : { recordApiCall: input.recordApiCall };
}
