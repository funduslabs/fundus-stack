import type { IRole } from "@fundusstack/platform-sdk";

/**
 * Whether the name or the description of a role contains a searched text, in any case.
 *
 * @param role The role.
 * @param search The text as typed; an empty one matches every role.
 * @returns Whether the role matches.
 */
export function matchesRole(role: IRole, search: string): boolean {
  const text = search.trim().toLowerCase();
  return [role.name, role.description].some((value = "") => value.toLowerCase().includes(text));
}
