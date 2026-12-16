import type { IResult } from "../interfaces/IResult.ts";
import { err } from "./err.ts";
import { ok } from "./ok.ts";

/**
 * Runs work that may throw or reject, such as a call of an external library,
 * and returns its outcome as a result.
 *
 * @param work - The work; sync or async.
 * @returns The value of the work, or what it threw or rejected with.
 */
export async function attempt<TValue>(
  work: () => Promise<TValue> | TValue,
): Promise<IResult<TValue, unknown>> {
  try {
    return ok(await work());
  } catch (error) {
    return err(error);
  }
}
