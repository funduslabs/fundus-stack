/**
 * The value of an option of `defineContractSteps` a feature needs; fails
 * with a message naming the option when the service did not set it.
 */
export function requireOption<T>(value: T | undefined, name: string): T {
  if (value === undefined) {
    throw new Error(`This contract feature needs the option ${name} of defineContractSteps.`);
  }
  return value;
}
