import type { IResult } from "@fundusstack/platform-sdk/core";

/**
 * The value of a result; its error is thrown, as a fixture fails its test.
 *
 * @param result - The result of a step of the fake platform.
 * @returns The value.
 */
export function valueOrThrow<TValue>(
  result: IResult<TValue, { readonly detail: string; readonly cause?: unknown }>,
): TValue {
  if (!result.isOk) throw new Error(result.error.detail, { cause: result.error.cause });
  return result.value;
}
