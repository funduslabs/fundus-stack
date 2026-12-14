import { isDeepStrictEqual } from "node:util";

/**
 * Compares the options a Module Federation plugin runs with against the ones
 * the preset fixes, so no plugin changes them unnoticed (for example with
 * `registerOptionsTransformer`). Exposes are compared by their import,
 * because the plugin normalises them in place.
 * @param actual The options of the plugin.
 * @param expected The options the preset fixed.
 * @returns The violations, empty when the options are as fixed.
 */
export function federationOptionViolations(
  actual: Readonly<Record<string, unknown>>,
  expected: Readonly<Record<string, unknown>>,
): string[] {
  return Object.entries(expected).flatMap(([option, value]) => {
    const [left, right] =
      option === "exposes" ? [importsOf(actual[option]), importsOf(value)] : [actual[option], value];
    if (isDeepStrictEqual(left, right)) return [];
    return [`${option} is ${JSON.stringify(actual[option])}, expected ${JSON.stringify(value)}`];
  });
}

/** The imports of each expose, whether written as a path or as `{ import }`. */
function importsOf(exposes: unknown): unknown {
  if (exposes === null || typeof exposes !== "object" || Array.isArray(exposes)) return exposes;
  return Object.fromEntries(
    Object.entries(exposes).map(([key, value]: [string, unknown]) => [
      key,
      [typeof value === "object" && value !== null ? Reflect.get(value, "import") : value].flat(),
    ]),
  );
}
