import type { IRoleRow } from "../../../interfaces/IRoleRow.ts";
import type { IRoleSortField } from "../interfaces/IRoleSortField.ts";

/**
 * The cursor value of a role for a sort field.
 */
export function roleSortValueOf(role: IRoleRow, field: string): string {
  const values: Readonly<Record<string, string>> = {
    name: role.name,
    createdAt: role.createdAt.toISOString(),
    id: role.id,
  } satisfies Record<IRoleSortField, string>;
  return values[field] ?? role.id;
}
