import type { IPrincipalReference } from "@fundusstack/module-sdk/components";
import { DRAWER_PRINCIPAL_TYPES } from "../constants/DRAWER_PRINCIPAL_TYPES.ts";

/**
 * The user, team or service account that an address opens.
 *
 * @param key What the address says, from `principalKey`; anything, as users can change it.
 * @returns The principal, or `undefined` for any other text.
 */
export function openPrincipalOf(key: unknown): IPrincipalReference | undefined {
  if (typeof key !== "string") return undefined;
  const type = DRAWER_PRINCIPAL_TYPES.find((candidate) => key.startsWith(`${candidate}:`));
  return type === undefined ? undefined : { type, id: key.slice(type.length + 1) };
}
