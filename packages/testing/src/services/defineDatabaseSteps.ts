import { ok } from "node:assert/strict";
import { Then } from "@cucumber/cucumber";
import { createUuidV7 } from "@fundusstack/core";
import type { IExchangeWorld } from "../interfaces/IExchangeWorld.ts";
import { queryAsTenant } from "./queryAsTenant.ts";
import { useDatabase } from "./useDatabase.ts";
import { countVisibleRows } from "./countVisibleRows.ts";
import { policyProblemOf } from "./policyProblemOf.ts";
import { readTableKeys } from "./readTableKeys.ts";
import { readTablePolicies } from "./readTablePolicies.ts";
import { tenantTablesOf } from "./tenantTablesOf.ts";
import type { IContractSteps } from "../interfaces/IContractSteps.ts";
import { requireOption } from "./requireOption.ts";

/**
 * Registers the steps of the data isolation feature, inspected on the
 * catalogs and as the application role: the
 * role cannot get around row-level security, every table but the declared
 * global ones has `tenant_id`, forces row-level security, keys on
 * `tenant_id` first and references other tenant tables with it, and a
 * transaction sees no row of another tenant.
 *
 * @param options - The service's settings; `database` names the schema and roles to inspect.
 */
export function defineDatabaseSteps(options: IContractSteps): void {
  /** The `database` option, for the steps to call for their scenario. */
  const databaseOption = requireOption(options.database, "database");

  Then(
    "the application role is no superuser, cannot bypass row-level security and owns no table",
    async function (this: IExchangeWorld) {
      if (!databaseOption.isOk) throw new Error(databaseOption.error.detail);
      const database = databaseOption.value(this);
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
      ok(
        wrong.length === 0,
        `The application role can get around row-level security:\n  ${wrong.join("\n  ")}`,
      );
    },
  );

  Then(
    "every table of the service's schema but its global tables has a tenant_id column",
    async function (this: IExchangeWorld) {
      if (!databaseOption.isOk) throw new Error(databaseOption.error.detail);
      const missing = (await tenantTablesOf(databaseOption.value(this)))
        .filter((table) => !table.hasTenantId)
        .map((table) => table.name);
      ok(missing.length === 0, `Tables without tenant_id: ${missing.join(", ")}`);
    },
  );

  Then("every tenant table forces row-level security with a policy", async function (this: IExchangeWorld) {
    if (!databaseOption.isOk) throw new Error(databaseOption.error.detail);
    const wrong = (await tenantTablesOf(databaseOption.value(this)))
      .filter((table) => !table.isEnabled || !table.isForced || table.policies.length === 0)
      .map((table) => table.name);
    ok(wrong.length === 0, `Tables that do not force row-level security with a policy: ${wrong.join(", ")}`);
  });

  Then(
    "every policy of a tenant table binds reads and writes to the tenant of the transaction",
    async function (this: IExchangeWorld) {
      if (!databaseOption.isOk) throw new Error(databaseOption.error.detail);
      const database = databaseOption.value(this);
      const tenantTables = new Set((await tenantTablesOf(database)).map((table) => table.name));
      const problems = (await readTablePolicies(database.url, database.schema))
        .filter((policy) => tenantTables.has(policy.table))
        .flatMap((policy) => policyProblemOf(policy) ?? []);
      ok(problems.length === 0, `Policies that let rows through:\n  ${problems.join("\n  ")}`);
    },
  );

  Then(
    "every primary and unique key of a tenant table is composite and starts with tenant_id",
    async function (this: IExchangeWorld) {
      if (!databaseOption.isOk) throw new Error(databaseOption.error.detail);
      const database = databaseOption.value(this);
      const tenantTables = new Set((await tenantTablesOf(database)).map((table) => table.name));
      const keys = (await readTableKeys(database.url, database.schema, "unique")).filter((key) =>
        tenantTables.has(key.table),
      );
      const keyless = [...tenantTables].filter((table) => !keys.some((key) => key.table === table));
      ok(keyless.length === 0, `Tenant tables without a primary or unique key: ${keyless.join(", ")}`);
      const wrong = keys
        .filter((key) => key.columns[0] !== "tenant_id" || key.columns.length < 2)
        .map((key) => `${key.table}.${key.name}`);
      ok(wrong.length === 0, `Keys that are not composite keys starting with tenant_id: ${wrong.join(", ")}`);
    },
  );

  Then("every foreign key between tenant tables joins on tenant_id", async function (this: IExchangeWorld) {
    if (!databaseOption.isOk) throw new Error(databaseOption.error.detail);
    const database = databaseOption.value(this);
    const tenantTables = new Set((await tenantTablesOf(database)).map((table) => table.name));
    const keys = (await readTableKeys(database.url, database.schema, "foreign")).filter(
      (key) => tenantTables.has(key.table) && tenantTables.has(key.referencedTable ?? ""),
    );
    const wrong = keys
      .filter((key) => {
        const position = key.columns.indexOf("tenant_id");
        return position === -1 || key.referencedColumns?.[position] !== "tenant_id";
      })
      .map((key) => `${key.table}.${key.name}`);
    ok(wrong.length === 0, `Foreign keys that do not join on tenant_id: ${wrong.join(", ")}`);
  });

  Then(
    "a transaction of another tenant sees no row of any tenant table",
    async function (this: IExchangeWorld) {
      if (!databaseOption.isOk) throw new Error(databaseOption.error.detail);
      const database = databaseOption.value(this);
      const tables = (await tenantTablesOf(database)).map((table) => table.name);
      const counts = await queryAsTenant(
        { url: database.applicationUrl, tenantId: createUuidV7() },
        (transaction) => countVisibleRows(transaction, database.schema, tables),
      );
      const seen = [...counts]
        .filter(([, count]) => count > 0)
        .map(([table, count]) => `${table} (${count})`);
      ok(seen.length === 0, `A transaction of an unknown tenant sees rows of: ${seen.join(", ")}`);
    },
  );

  Then(
    "the application role sees no row of any tenant table outside a tenant transaction",
    async function (this: IExchangeWorld) {
      if (!databaseOption.isOk) throw new Error(databaseOption.error.detail);
      const database = databaseOption.value(this);
      const tables = (await tenantTablesOf(database)).map((table) => table.name);
      const counts = await useDatabase(database.applicationUrl, (sql) =>
        countVisibleRows(sql, database.schema, tables),
      );
      const seen = [...counts]
        .filter(([, count]) => count > 0)
        .map(([table, count]) => `${table} (${count})`);
      ok(
        seen.length === 0,
        `Outside a tenant transaction the application role sees rows of: ${seen.join(", ")}`,
      );
    },
  );
}
