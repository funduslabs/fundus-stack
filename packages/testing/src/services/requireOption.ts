import { err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";

/**
 * The value of an option of `defineContractSteps` a feature needs;
 * `invalid_config` naming the option when the service did not set it.
 *
 * @param value - The option's value, `undefined` when the service did not set it.
 * @param name - The option's name, used in the error's detail.
 * @returns The value, or `invalid_config` when it is not set.
 */
export function requireOption<TValue>(
  value: TValue | undefined,
  name: string,
): IResult<TValue, IError<"invalid_config">> {
  if (value === undefined) {
    return err({
      code: "invalid_config",
      detail: `This contract feature needs the option ${name} of defineContractSteps.`,
    });
  }
  return ok(value);
}
