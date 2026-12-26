import { splitList } from "@fundusstack/server-sdk/http";

/**
 * The relationships an `include` value names that are among the allowed
 * ones; operations that document no `400` ignore the others.
 *
 * @param value - The comma-separated `include` parameter, absent when not given.
 * @param allowed - The relationships the operation can include.
 * @returns The requested relationships that are allowed; empty without `include`.
 */
export function requestedIncludes(value: string | undefined, allowed: readonly string[]): string[] {
  return value === undefined ? [] : splitList(value).filter((name) => allowed.includes(name));
}
