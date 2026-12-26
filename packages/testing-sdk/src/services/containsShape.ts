import { partialDeepStrictEqual } from "node:assert/strict";
import { attemptSync } from "@fundusstack/platform-sdk/core";

/**
 * Whether a value contains a shape (`partialDeepStrictEqual`).
 *
 * @param value - The value to search, e.g. a response body.
 * @param shape - The members and values it must have; members it does not name may differ.
 * @returns `true` when every member of the shape is in the value with the same value.
 */
export function containsShape(value: unknown, shape: unknown): boolean {
  return attemptSync(() => partialDeepStrictEqual(value, shape)).isOk;
}
