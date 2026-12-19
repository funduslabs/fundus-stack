import { isJsonObject } from "./isJsonObject.ts";

/**
 * The members of a JSON object whose values are JSON objects themselves,
 * such as the path items of `paths` or the kinds of `components`; none
 * when the value is no JSON object.
 *
 * @param value - The value whose members are read.
 * @returns The members whose values are JSON objects, by name.
 */
export function objectMembersOf(value: unknown): Record<string, Record<string, unknown>> {
  if (!isJsonObject(value)) return {};
  return Object.fromEntries(
    Object.entries(value).flatMap(([name, member]) => (isJsonObject(member) ? [[name, member]] : [])),
  );
}
