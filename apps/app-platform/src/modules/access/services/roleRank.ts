import type { IRole } from "@fundusstack/platform-sdk";
import { BUILT_IN_ROLE_ORDER } from "../constants/BUILT_IN_ROLE_ORDER.ts";

/**
 * Where a role stands: the built-in roles in their order of power, then the custom roles.
 *
 * @param role The role.
 * @returns Its rank, lower first.
 */
export function roleRank(role: IRole): number {
  const index = BUILT_IN_ROLE_ORDER.indexOf(role.builtIn ?? "");
  return index === -1 ? BUILT_IN_ROLE_ORDER.length : index;
}
