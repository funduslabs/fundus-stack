/**
 * Whether the tests run in continuous integration: `CI` is set and not empty.
 *
 * @returns Whether `CI` is set.
 */
export function isContinuousIntegration(): boolean {
  const ci = process.env["CI"];
  return ci !== undefined && ci !== "";
}
