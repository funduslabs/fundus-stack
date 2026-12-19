import type { Sql } from "postgres";

/**
 * A step of the start that runs as the owner role.
 */
export interface IGrantApplicationRoleArgs {
  /** One connection of the owner role, holding the migration lock. */
  readonly owner: Sql;
  /** Name of the application role that gets its rights. */
  readonly applicationRole: string;
}
