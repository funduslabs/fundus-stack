import { err, type IError, type IResult, ok } from "@fundusstack/core";

/**
 * The value of an option of `defineContractSteps` a feature needs;
 * `invalid_config` naming the option when the service did not set it.
 */
export function requireOption<T>(value: T | undefined, name: string): IResult<T, IError<"invalid_config">> {
  if (value === undefined) {
    return err({
      code: "invalid_config",
      detail: `This contract feature needs the option ${name} of defineContractSteps.`,
    });
  }
  return ok(value);
}
