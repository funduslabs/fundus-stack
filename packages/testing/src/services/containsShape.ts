import { partialDeepStrictEqual } from "node:assert/strict";
import { attemptSync } from "@fundusstack/core";

/** Whether a value containsShape a shape (`partialDeepStrictEqual`). */
export function containsShape(value: unknown, shape: unknown): boolean {
  return attemptSync(() => partialDeepStrictEqual(value, shape)).isOk;
}
