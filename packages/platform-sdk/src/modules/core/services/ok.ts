import type { IResult } from "../interfaces/IResult.ts";

/**
 * Creates the result of a success.
 *
 * @param value - What the function produced.
 * @returns The successful result.
 */
export function ok<TValue>(value: TValue): IResult<TValue, never> {
  return { isOk: true, value };
}
