import { splitList } from "./splitList.ts";

/**
 * Collects the query members `<family>[<name>]` (e.g. `filter[status]`) of a
 * validated query into `{ name: values }`, splitting comma-separated values.
 *
 * @param query - The validated query of the request.
 * @param family - The name before the brackets, such as `filter` or `fields`.
 * @returns The values of every member of the family by the name inside its brackets.
 */
export function collectBracketParameters(
  query: Readonly<Record<string, unknown>>,
  family: string,
): Record<string, string[]> {
  const prefix = `${family}[`;
  const collected: Record<string, string[]> = {};
  for (const [key, value] of Object.entries(query)) {
    if (!key.startsWith(prefix) || !key.endsWith("]") || typeof value !== "string") continue;
    collected[key.slice(prefix.length, -1)] = splitList(value);
  }
  return collected;
}
