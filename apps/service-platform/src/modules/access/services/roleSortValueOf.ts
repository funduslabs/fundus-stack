import type { RoleRow } from "../../../interfaces/RoleRow.ts";
import type { RoleSortField } from "../interfaces/RoleSortField.ts";

/**
 * The cursor value of a role for a sort field.
 */
export function roleSortValueOf(role: RoleRow, field: string): string {
  const values: Readonly<Record<RoleSortField, string>> = {
    name: role.name,
    createdAt: role.createdAt.toISOString(),
    id: role.id,
  };
  return values[field as RoleSortField];
}
