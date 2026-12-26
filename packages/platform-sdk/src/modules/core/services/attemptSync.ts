import type { IResult } from "../interfaces/IResult.ts";
import { err } from "./err.ts";
import { ok } from "./ok.ts";

/**
 * Runs synchronous work that may throw, such as `JSON.parse`, and returns
 * its outcome as a result.
 *
 * @param work - The work.
 * @returns The value of the work, or what it threw.
 */
export function attemptSync<TValue>(work: () => TValue): IResult<TValue, unknown> {
  try {
    return ok(work());
  } catch (error) {
    return err(error);
  }
}
