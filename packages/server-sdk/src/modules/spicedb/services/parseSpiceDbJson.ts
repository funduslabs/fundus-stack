import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { ISpiceDbError } from "../interfaces/ISpiceDbError.ts";

/**
 * Parses one JSON value of an answer of SpiceDB.
 *
 * @param text - The JSON text.
 * @returns The parsed value, or a `SpiceDbError` when it is no JSON.
 */
export function parseSpiceDbJson<TValue>(text: string): IResult<TValue, ISpiceDbError> {
  try {
    const value: TValue = JSON.parse(text);
    return ok(value);
  } catch (error) {
    return err({ spiceDbStatus: undefined, detail: "SpiceDB answered no valid JSON", cause: error });
  }
}
