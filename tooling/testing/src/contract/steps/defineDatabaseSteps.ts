import { deepStrictEqual, ok } from "node:assert/strict";
import { Then } from "@cucumber/cucumber";
import { createId } from "@funduslabs/core";
import type { ExchangeWorld } from "../../interfaces/ExchangeWorld.ts";
import { queryAsTenant } from "../../postgres/queryAsTenant.ts";
import { useDatabase } from "../../postgres/useDatabase.ts";
import { countVisibleRows } from "../database/countVisibleRows.ts";
import { readTableKeys } from "../database/readTableKeys.ts";
import { tenantTablesOf } from "../database/tenantTablesOf.ts";
import type { ContractDatabase } from "../interfaces/ContractDatabase.ts";
import type { ContractStepsInput } from "../interfaces/ContractStepsInput.ts";
import { requireOption } from "../requireOption.ts";

/**
 * Registers the steps of the data isolation feature (ADR G-0011 §7.4.3,
 * §7.4.4), inspected on the catalogs and as the application role: the
 * role cannot get around row-level security, every table but the declared
 * global ones has `tenant_id`, forces row-level security, keys on
 * `tenant_id` first and references other tenant tables with it, and a
 * transaction sees no row of another tenant.
 */
export function defineDatabaseSteps(options: ContractStepsInput): void {
  /** The `database` option for this scenario. */
  const databaseOf = (world: ExchangeWorld): ContractDatabase =>
    requireOption(options.database, "database")(world);

  Then(
    "the application role is no superuser, cannot bypass row-level security and owns no table",
    async function (this: ExchangeWorld) {
      const database = databaseOf(this);
      const role = decodeURIComponent(new URL(database.applicationUrl).username);
      const [found] = await useDatabase(
        database.url,
        (sql) =>
          sql<{ superuser: boolean; bypassRls: boolean; ownedTables: number }[]>`
            select r.rolsuper as superuser, r.rolbypassrls as "bypassRls",
              (select count(*)::int from pg_class c join pg_namespace n on n.oid = c.relnamespace
                where n.nspname = ${database.schema} and c.relowner = r.oid) as "ownedTables"
            from pg_roles r where r.rolname = ${role}`,
      );
      ok(found, `The application role ${role} does not exist.`);
      deepStrictEqual(found, { superuser: false, bypassRls: false, ownedTables: 0 });
    },
  );

  Then(
    "every table of the service's schema but its global tables has a tenant_id column",
    async function (this: ExchangeWorld) {
      const missing = (await tenantTablesOf(databaseOf(this)))
        .filter((table) => !table.hasTenantId)
        .map((table) => table.name);
      ok(missing.length === 0, `Tables without tenant_id: ${missing.join(", ")}`);
    },
  );

  Then("every tenant table forces row-level security with a policy", async function (this: ExchangeWorld) {
    const wrong = (await tenantTablesOf(databaseOf(this)))
      .filter((table) => !table.enabled || !table.forced || table.policies.length === 0)
      .map((table) => table.name);
    ok(wrong.length === 0, `Tables that do not force row-level security with a policy: ${wrong.join(", ")}`);
  });

  Then(
    "every primary and unique key of a tenant table starts with tenant_id",
    async function (this: ExchangeWorld) {
      const database = databaseOf(this);
      const tenantTables = new Set((await tenantTablesOf(database)).map((table) => table.name));
      const keys = (await readTableKeys(database.url, database.schema, "unique")).filter((key) =>
        tenantTables.has(key.table),
      );
      const wrong = keys
        .filter((key) => key.columns[0] !== "tenant_id")
        .map((key) => `${key.table}.${key.name}`);
      ok(wrong.length === 0, `Keys that do not start with tenant_id: ${wrong.join(", ")}`);
    },
  );

  Then("every foreign key between tenant tables joins on tenant_id", async function (this: ExchangeWorld) {
    const database = databaseOf(this);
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
    async function (this: ExchangeWorld) {
      const database = databaseOf(this);
      const tables = (await tenantTablesOf(database)).map((table) => table.name);
      const counts = await queryAsTenant(
        { url: database.applicationUrl, tenantId: createId("tnt") },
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
    async function (this: ExchangeWorld) {
      const database = databaseOf(this);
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
