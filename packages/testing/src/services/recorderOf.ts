import type { IFakePlatformSteps } from "../interfaces/IFakePlatformSteps.ts";
import type { ICallProductArgs } from "../interfaces/ICallProductArgs.ts";

/**
 * The `recordApiCall` option of a call, if set.
 *
 * @param input - The options of the fake platform's steps that may carry `recordApiCall`.
 * @returns An object to spread into the call's arguments, empty when the option is not set.
 */
export function recorderOf(input: IFakePlatformSteps): Pick<ICallProductArgs, "recordApiCall"> {
  return input.recordApiCall === undefined ? {} : { recordApiCall: input.recordApiCall };
}
