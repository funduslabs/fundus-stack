import { err, type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import { sql } from "drizzle-orm";
import { platformSchema } from "../tables/platformSchema.ts";
import type { DatabaseContext } from "../interfaces/DatabaseContext.ts";

/**
 * Refuses an application role that row-level security would not hold
 * (ADR G-0011 §7.4.3): a superuser, a role with `BYPASSRLS`, or the owner of
 * a table of the `platform` schema.
 */
export async function assertApplicationRole(context: DatabaseContext): Promise<IResult<void, RequestError>> {
  const [role] = await context.database.execute<{
    readonly name: string;
    readonly superuser: boolean;
    readonly bypassRls: boolean;
    readonly ownedTables: number;
  }>(sql`
    select current_user as "name", rolsuper as "superuser", rolbypassrls as "bypassRls",
      (select count(*)::int from pg_tables where schemaname = ${platformSchema.schemaName} and tableowner = current_user) as "ownedTables"
    from pg_roles where rolname = current_user`);
  if (role === undefined) return refused("The application role is not in pg_roles.");
  if (role.superuser || role.bypassRls || role.ownedTables > 0) {
    return refused(
      `The application role ${role.name} must not be a superuser, have BYPASSRLS or own tables of the platform schema; use a separate owner role in platform.database.ownerUrl.`,
    );
  }
  return ok(undefined);
}

/** The failure of the start step, with the reason as its detail, which the readiness probe shows. */
function refused(detail: string): IResult<never, RequestError> {
  return err({ code: "invalid_config", detail });
}
