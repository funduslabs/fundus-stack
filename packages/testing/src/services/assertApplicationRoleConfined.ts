import { ok } from "node:assert/strict";
import type { IContractDatabase } from "../interfaces/IContractDatabase.ts";
import { useDatabase } from "./useDatabase.ts";

/**
 * Asserts that the application role and every role granted to it is no
 * superuser, cannot bypass row-level security and owns no table of the
 * service's schema.
 *
 * @param database - The service's database, schema and roles.
 */
export async function assertApplicationRoleConfined(database: IContractDatabase): Promise<void> {
  const role = decodeURIComponent(new URL(database.applicationUrl).username);
  const roles = await useDatabase(
    database.url,
    (sql) =>
      sql<{ name: string; isSuperuser: boolean; canBypassRls: boolean; ownedTables: number }[]>`
            select r.rolname as name, r.rolsuper as "isSuperuser", r.rolbypassrls as "canBypassRls",
              (select count(*)::int from pg_class c join pg_namespace n on n.oid = c.relnamespace
                where n.nspname = ${database.schema} and c.relkind in ('r', 'p') and c.relowner = r.oid) as "ownedTables"
            from pg_roles r
            where r.rolname = ${role} or pg_has_role(${role}, r.oid, 'MEMBER')`,
  );
  ok(
    roles.some((found) => found.name === role),
    `The application role ${role} does not exist.`,
  );
  const wrong = roles
    .filter((found) => found.isSuperuser || found.canBypassRls || found.ownedTables > 0)
    .map(
      (found) =>
        `${found.name}${found.name === role ? "" : ` (granted to ${role})`}: superuser ${found.isSuperuser}, BYPASSRLS ${found.canBypassRls}, owns ${found.ownedTables} tables`,
    );
  ok(wrong.length === 0, `The application role can get around row-level security:\n  ${wrong.join("\n  ")}`);
}
