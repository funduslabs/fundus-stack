import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { sql } from "drizzle-orm";
import { platformSchema } from "../tables/platformSchema.ts";
import { useDatabase } from "../clients/useDatabase.ts";

/**
 * Refuses an application role that row-level security would not hold: a
 * superuser, a role with `BYPASSRLS`, or the owner of a table of the
 * `platform` schema.
 *
 * @returns Nothing when the role is held by row-level security, or `invalid_config` with the reason.
 */
export async function assertApplicationRole(): Promise<IResult<void, IRequestError>> {
  const [role] = await useDatabase().execute<{
    readonly name: string;
    readonly isSuperuser: boolean;
    readonly canBypassRls: boolean;
    readonly ownedTables: number;
  }>(sql`
    select current_user as "name", rolsuper as "isSuperuser", rolbypassrls as "canBypassRls",
      (select count(*)::int from pg_tables where schemaname = ${platformSchema.schemaName} and tableowner = current_user) as "ownedTables"
    from pg_roles where rolname = current_user`);
  if (role === undefined) return refused("The application role is not in pg_roles.");
  if (role.isSuperuser || role.canBypassRls || role.ownedTables > 0) {
    return refused(
      `The application role ${role.name} must not be a superuser, have BYPASSRLS or own tables of the platform schema; use a separate owner role in platform.database.ownerUrl.`,
    );
  }
  return ok(undefined);
}

/** The failure of the start step, with the reason as its detail, which the readiness probe shows. */
function refused(detail: string): IResult<never, IRequestError> {
  return err({ code: "invalid_config", detail });
}
