import type { IPrincipalReference } from "../../interfaces/IPrincipalReference.ts";

/**
 * The key of a principal in a selection or a table.
 *
 * @param principal The user, team or service account.
 * @returns `<type>:<id>`.
 */
export function principalKey(principal: IPrincipalReference): string {
  return `${principal.type}:${principal.id}`;
}
