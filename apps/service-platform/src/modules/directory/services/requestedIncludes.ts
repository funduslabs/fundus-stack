import { splitList } from "../../../http/jsonApi/splitList.ts";

/**
 * The relationships an `include` value names that are among the allowed
 * ones; operations that document no `400` ignore the others.
 */
export function requestedIncludes(value: string | undefined, allowed: readonly string[]): string[] {
  return value === undefined ? [] : splitList(value).filter((name) => allowed.includes(name));
}
