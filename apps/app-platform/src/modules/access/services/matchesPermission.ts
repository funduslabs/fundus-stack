import type { IPermission } from "@fundusstack/platform-sdk";

/**
 * Whether the name, the description or the id of a permission contains a searched text, in any case.
 *
 * @param permission The permission.
 * @param search The text as typed; an empty one matches every permission.
 * @returns Whether the permission matches.
 */
export function matchesPermission(permission: IPermission, search: string): boolean {
  const text = search.trim().toLowerCase();
  return [permission.name, permission.description, permission.id].some((value = "") =>
    value.toLowerCase().includes(text),
  );
}
