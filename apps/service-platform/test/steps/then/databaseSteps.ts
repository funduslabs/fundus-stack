/**
 * @file `Then` steps that inspect PostgreSQL (ADR G-0013 §3.8): the schema
 * the service migrated, its roles, row-level security, composite keys and
 * the outbox, and that tokens are stored hashed.
 */
import { deepStrictEqual, equal, ok, rejects } from "node:assert/strict";
import { createHash } from "node:crypto";
import { Then } from "@cucumber/cucumber";
import { applicationUrl } from "../../support/database/applicationUrl.ts";
import { countMigrations } from "../../support/database/countMigrations.ts";
import { queryAsTenant } from "../../support/database/queryAsTenant.ts";
import { superuserUrl } from "../../support/database/superuserUrl.ts";
import { useDatabase } from "../../support/database/useDatabase.ts";
import { interpolate } from "../../support/http/interpolate.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { requireTenant } from "../../support/requireTenant.ts";
import { waitUntil } from "../../support/waitUntil.ts";

Then(
  "the schema {string} has the tables {string}",
  async function (this: PlatformWorld, schema: string, list: string) {
    const rows = await useDatabase(
      superuserUrl(this),
      (sql) => sql<{ name: string }[]>`select tablename as name from pg_tables where schemaname = ${schema}`,
    );
    const tables = new Set(rows.map((row) => row.name));
    for (const table of list.split(",").map((name) => name.trim())) {
      ok(tables.has(table), `${schema} has no table ${table}; it has ${[...tables].join(", ")}.`);
    }
  },
);

Then("every migration was applied once", async function (this: PlatformWorld) {
  const rows = await useDatabase(
    superuserUrl(this),
    (sql) => sql<{ hash: string }[]>`select hash from platform.__drizzle_migrations`,
  );
  equal(rows.length, countMigrations(), "Not every migration was recorded exactly once.");
  equal(new Set(rows.map((row) => row.hash)).size, rows.length, "A migration was applied twice.");
});

Then(
  "the owner role owns every table of the schema {string}",
  async function (this: PlatformWorld, schema: string) {
    const owners = await useDatabase(
      superuserUrl(this),
      (sql) =>
        sql<
          { owner: string }[]
        >`select distinct tableowner as owner from pg_tables where schemaname = ${schema}`,
    );
    deepStrictEqual(
      owners.map((row) => row.owner),
      [this.environment.postgres.owner.user],
    );
  },
);

Then(
  "the application role is no superuser and cannot bypass row-level security",
  async function (this: PlatformWorld) {
    const [role] = await useDatabase(
      superuserUrl(this),
      (sql) =>
        sql<{ superuser: boolean; bypassRls: boolean }[]>`
        select rolsuper as superuser, rolbypassrls as "bypassRls" from pg_roles
        where rolname = ${this.environment.postgres.application.user}`,
    );
    deepStrictEqual(role, { superuser: false, bypassRls: false });
  },
);

Then("the application role cannot read the migration records", async function (this: PlatformWorld) {
  await rejects(
    useDatabase(applicationUrl(this), (sql) => sql`select * from platform.__drizzle_migrations`),
    /permission denied/u,
  );
});

Then(
  "every table with a tenant_id column forces row-level security with the policy {string}",
  async function (this: PlatformWorld, policy: string) {
    const tables = await useDatabase(
      superuserUrl(this),
      (sql) =>
        sql<{ name: string; enabled: boolean; forced: boolean; policies: string[] }[]>`
          select c.relname as name, c.relrowsecurity as enabled, c.relforcerowsecurity as forced,
            array(select polname::text from pg_policy where polrelid = c.oid) as policies
          from pg_class c join pg_namespace n on n.oid = c.relnamespace
          where n.nspname = 'platform' and c.relkind = 'r'
            and exists (select 1 from pg_attribute a where a.attrelid = c.oid and a.attname = 'tenant_id')`,
    );
    ok(tables.length > 0, "No table has a tenant_id column.");
    for (const table of tables) {
      ok(table.enabled && table.forced, `${table.name} does not force row-level security.`);
      ok(table.policies.includes(policy), `${table.name} has no policy ${policy}.`);
    }
  },
);

Then(
  "every primary and unique key of a table with a tenant_id column starts with tenant_id",
  async function (this: PlatformWorld) {
    const keys = await useDatabase(
      superuserUrl(this),
      (sql) =>
        sql<{ table: string; key: string; firstColumn: string }[]>`
          select c.relname as table, i.relname as key, a.attname as "firstColumn"
          from pg_index x
          join pg_class c on c.oid = x.indrelid
          join pg_class i on i.oid = x.indexrelid
          join pg_namespace n on n.oid = c.relnamespace
          join pg_attribute a on a.attrelid = c.oid and a.attnum = x.indkey[0]
          where n.nspname = 'platform' and (x.indisprimary or x.indisunique)
            and exists (select 1 from pg_attribute t where t.attrelid = c.oid and t.attname = 'tenant_id')`,
    );
    ok(keys.length > 0, "No key of a tenant table was found.");
    for (const key of keys)
      equal(key.firstColumn, "tenant_id", `${key.table}.${key.key} does not start with tenant_id.`);
  },
);

Then(
  "a transaction of tenant {string} sees {int} outbox message(s) of tenant {string}",
  async function (this: PlatformWorld, reader: string, count: number, owner: string) {
    const ownerId = requireTenant(this, owner).id;
    const [row] = await queryAsTenant(
      { url: applicationUrl(this), tenantId: requireTenant(this, reader).id },
      (transaction) =>
        transaction<
          { count: number }[]
        >`select count(*)::int as count from platform.outbox_message where tenant_id = ${ownerId}`,
    );
    equal(row?.count, count);
  },
);

Then(
  "the application role sees no outbox message outside a tenant transaction",
  async function (this: PlatformWorld) {
    const [row] = await useDatabase(
      applicationUrl(this),
      (sql) => sql<{ count: number }[]>`select count(*)::int as count from platform.outbox_message`,
    );
    equal(row?.count, 0);
  },
);

Then(
  "a transaction of tenant {string} cannot write an outbox message of tenant {string}",
  async function (this: PlatformWorld, writer: string, owner: string) {
    const ownerId = requireTenant(this, owner).id;
    await rejects(
      queryAsTenant(
        { url: applicationUrl(this), tenantId: requireTenant(this, writer).id },
        (transaction) =>
          transaction`insert into platform.outbox_message (tenant_id, id, payload) values (${ownerId}, ${`obx_${this.scenarioId}`}, '{}')`,
      ),
      /row-level security/u,
    );
  },
);

Then(
  "the outbox message {string} is processed after {int} attempt(s)",
  async function (this: PlatformWorld, idText: string, attempts: number) {
    const id = interpolate(idText, this.values);
    const row = await waitUntil(
      async () => {
        const [message] = await useDatabase(
          superuserUrl(this),
          (sql) =>
            sql<
              { status: string; attempts: number }[]
            >`select status, attempts from platform.outbox_message where id = ${id}`,
        );
        return message?.status === "processed" ? message : undefined;
      },
      { timeoutMs: 10_000, description: `outbox message ${id} to be processed` },
    );
    equal(row.attempts, attempts);
  },
);

Then(
  "all {int} outbox messages are processed after one attempt each",
  { timeout: 30_000 },
  async function (this: PlatformWorld, count: number) {
    const rows = await waitUntil(
      async () => {
        const messages = await useDatabase(
          superuserUrl(this),
          (sql) =>
            sql<{ status: string; attempts: number }[]>`select status, attempts from platform.outbox_message`,
        );
        return messages.length === count && messages.every((message) => message.status === "processed")
          ? messages
          : undefined;
      },
      { timeoutMs: 25_000, description: `${count} processed outbox messages` },
    );
    ok(
      rows.every((row) => row.attempts === 1),
      "A message was claimed more than once.",
    );
  },
);

Then(
  "tenant {string} stores the token {string} only as its hash",
  async function (this: PlatformWorld, tenant: string, alias: string) {
    const secret = this.values.get(`${alias}.token`) ?? "";
    const tokenId = this.values.get(`${alias}.tokenId`) ?? "";
    const rows = await queryAsTenant(
      { url: applicationUrl(this), tenantId: requireTenant(this, tenant).id },
      (transaction) =>
        transaction<
          { tokenHash: string; row: string }[]
        >`select token_hash as "tokenHash", row_to_json(t)::text as row from platform.identity_token t where id = ${tokenId}`,
    );
    equal(rows.length, 1);
    equal(rows[0]?.tokenHash, createHash("sha256").update(secret, "utf8").digest("base64url"));
    ok(!(rows[0]?.row ?? "").includes(secret), "The token secret is stored in plain text.");
  },
);

Then(
  "every outbox message of tenant {string} is processed after one attempt",
  async function (this: PlatformWorld, alias: string) {
    const tenantId = requireTenant(this, alias).id;
    const rows = await waitUntil(
      async () => {
        const messages = await useDatabase(
          superuserUrl(this),
          (sql) =>
            sql<
              { status: string; attempts: number }[]
            >`select status, attempts from platform.outbox_message where tenant_id = ${tenantId}`,
        );
        return messages.length > 0 && messages.every((message) => message.status === "processed")
          ? messages
          : undefined;
      },
      { timeoutMs: 10_000, description: `the outbox messages of ${alias} to be processed` },
    );
    ok(
      rows.every((row) => row.attempts === 1),
      "A message was claimed more than once.",
    );
  },
);
