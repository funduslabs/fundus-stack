import type { IServiceAccount } from "../interfaces/IServiceAccount.ts";

/**
 * Whether two reads of a service account show the same attributes and owner.
 *
 * @param current - The service account as it was read now.
 * @param expected - The service account to compare it with, as read before or sent.
 * @returns `true` when every attribute, including the owner, is equal in both.
 */
export function sameRepresentation(current: IServiceAccount, expected: IServiceAccount): boolean {
  const keys = new Set([...Object.keys(current), ...Object.keys(expected)]);
  return [...keys].every((key) => Reflect.get(current, key) === Reflect.get(expected, key));
}
