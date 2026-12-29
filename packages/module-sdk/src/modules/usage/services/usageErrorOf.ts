import type { IUsageErrorProperties } from "../interfaces/IUsageErrorProperties.ts";
import { usageErrorCodeOf } from "./usageErrorCodeOf.ts";
import { usageStackOf } from "./usageStackOf.ts";

/** The name of a class of errors, not a text somebody assigned to `name`. */
const ERROR_NAME = /^[A-Za-z][A-Za-z0-9]{0,63}$/u;

/**
 * What is reported of an error: its name, its code and its stack trace,
 * never its message.
 *
 * @param error What was thrown, which may be anything.
 * @returns The properties that describe it.
 */
export function usageErrorOf(
  error: unknown,
): Pick<IUsageErrorProperties, "error_name" | "error_code" | "stack"> {
  const code = usageErrorCodeOf(error);
  const isError = error instanceof Error;
  return {
    error_name: isError && ERROR_NAME.test(error.name) ? error.name : "Error",
    ...(code !== undefined && { error_code: code }),
    stack: isError ? usageStackOf(error) : "",
  };
}
