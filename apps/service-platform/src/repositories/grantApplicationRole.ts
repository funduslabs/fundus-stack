import type { IGrantApplicationRoleArgs } from "../interfaces/IGrantApplicationRoleArgs.ts";
import { MIGRATIONS_TABLE } from "../constants/MIGRATIONS_TABLE.ts";
import { platformSchema } from "../tables/platformSchema.ts";

/**
 * Gives the application role what it needs and nothing more: use of the
 * `platform` schema and reading and writing rows of its tables, but no
 * ownership (so row-level security applies) and no access to the migration
 * records. Runs after every migration, so new tables are covered.
 *
 * @param input - The connection of the owner role that grants, and the name of the application role.
 */
export async function grantApplicationRole(input: IGrantApplicationRoleArgs): Promise<void> {
  const { owner, applicationRole } = input;
  const schema = owner(platformSchema.schemaName);
  const role = owner(applicationRole);
  await owner`grant usage on schema ${schema} to ${role}`;
  await owner`grant select, insert, update, delete on all tables in schema ${schema} to ${role}`;
  await owner`revoke all on ${schema}.${owner(MIGRATIONS_TABLE)} from ${role}`;
}
