import type { IPrincipalReference } from "@fundusstack/module-sdk/components";
import { TEAM_MEMBER_TYPES } from "../constants/TEAM_MEMBER_TYPES.ts";

/**
 * The user or service account of an option of `useTeamMemberOptions`.
 *
 * @param key The option's value, from `principalKey`.
 * @returns The user or service account, or `undefined` for any other text.
 */
export function teamMemberOf(key: string): IPrincipalReference | undefined {
  const type = TEAM_MEMBER_TYPES.find((candidate) => key.startsWith(`${candidate}:`));
  return type === undefined ? undefined : { type, id: key.slice(type.length + 1) };
}
