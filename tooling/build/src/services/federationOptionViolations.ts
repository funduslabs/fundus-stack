import { isDeepStrictEqual } from "node:util";

/**
 * Compares the options a Module Federation plugin will run with against the
 * ones the preset fixes, so a plugin cannot change them unnoticed (for example
 * with `registerOptionsTransformer`). Returns the violations.
 *
 * @param actual - The options the plugin will run with.
 * @param expected - The options the preset fixes; each must be deeply equal in `actual`.
 * @returns One message per differing option, naming both values; empty when all match.
 */
export function federationOptionViolations(
  actual: Record<string, unknown>,
  expected: Record<string, unknown>,
): string[] {
  const violations: string[] = [];
  for (const [option, value] of Object.entries(expected)) {
    if (!isDeepStrictEqual(actual[option], value)) {
      violations.push(`${option} is ${JSON.stringify(actual[option])}, expected ${JSON.stringify(value)}`);
    }
  }
  return violations;
}
