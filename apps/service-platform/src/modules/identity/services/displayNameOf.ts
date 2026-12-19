import type { IProviderIdentity } from "../interfaces/IProviderIdentity.ts";

/** Longest name a user may have. */
const MAX_LENGTH = 120;

/**
 * The name of a user that a single sign-on creates: the `name` of the ID
 * token, or the local part of the address.
 *
 * @param identity - What the ID token stated.
 * @param email - The vouched address.
 * @returns The name, at most 120 characters.
 */
export function displayNameOf(identity: IProviderIdentity, email: string): string {
  const name = identity.name?.trim() ?? "";
  const chosen = name === "" ? email.slice(0, email.lastIndexOf("@")) : name;
  return chosen.slice(0, MAX_LENGTH);
}
