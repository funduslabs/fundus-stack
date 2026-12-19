import type { IRoleRow } from "../../../interfaces/IRoleRow.ts";
import type { IRoleSortField } from "../interfaces/IRoleSortField.ts";

/**
 * The cursor value of a role for a sort field.
 *
 * @param role - The row the cursor points at.
 * @param field - The sort field: `name`, `createdAt` or `id`.
 * @returns The value of that field as text, the id for an unknown field.
 */
export function roleSortValueOf(role: IRoleRow, field: string): string {
  const values: Readonly<Record<string, string>> = {
    name: role.name,
    createdAt: role.createdAt.toISOString(),
    id: role.id,
  } satisfies Record<IRoleSortField, string>;
  return values[field] ?? role.id;
}
