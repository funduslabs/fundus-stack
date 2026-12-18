import type { IServiceAccount } from "../interfaces/IServiceAccount.ts";

/** Whether two reads of a service account show the same attributes and owner. */
export function sameRepresentation(current: IServiceAccount, expected: IServiceAccount): boolean {
  const keys = new Set([...Object.keys(current), ...Object.keys(expected)]);
  return [...keys].every(
    (key) => current[key as keyof IServiceAccount] === expected[key as keyof IServiceAccount],
  );
}
