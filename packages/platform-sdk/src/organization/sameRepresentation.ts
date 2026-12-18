import type { ServiceAccount } from "../interfaces/ServiceAccount.ts";

/** Whether two reads of a service account show the same attributes and owner. */
export function sameRepresentation(current: ServiceAccount, expected: ServiceAccount): boolean {
  const keys = new Set([...Object.keys(current), ...Object.keys(expected)]);
  return [...keys].every(
    (key) => current[key as keyof ServiceAccount] === expected[key as keyof ServiceAccount],
  );
}
