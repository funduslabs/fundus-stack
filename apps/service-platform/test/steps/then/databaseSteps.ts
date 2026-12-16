/**
 * @file `Then` steps that inspect PostgreSQL: the schema
 * the service migrated, its roles, the outbox under row-level security, and
 * that tokens are stored hashed. Row-level security and composite keys of
 * every tenant table are checked by the contract features.
 */
import { createUuidV7 } from "@fundusstack/core";
import { interpolate, queryAsTenant, useDatabase, waitUntil } from "@fundusstack/testing";
import { deepStrictEqual, equal, ok, rejects } from "node:assert/strict";
import { createHash } from "node:crypto";
import { Then } from "@cucumber/cucumber";
import { applicationUrl } from "../../support/database/applicationUrl.ts";
import { countMigrations } from "../../support/database/countMigrations.ts";
import { readMigrationDates } from "../../support/database/readMigrationDates.ts";
import { superuserUrl } from "../../support/database/superuserUrl.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { requireTenant } from "../../support/requireTenant.ts";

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

Then("every migration is dated after the one before it", function (this: PlatformWorld) {
  const late = readMigrationDates().filter(
    (date, index, dates) => index > 0 && date <= (dates[index - 1] ?? 0),
  );
  equal(late.length, 0, "An upgraded database skips a migration dated before the one it follows.");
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

Then("the application role cannot read the migration records", async function (this: PlatformWorld) {
  await rejects(
    useDatabase(applicationUrl(this), (sql) => sql`select * from platform.__drizzle_migrations`),
    /permission denied/u,
  );
});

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
          transaction`insert into platform.outbox_message (tenant_id, id, payload) values (${ownerId}, ${createUuidV7()}, '{}')`,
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
  "tenant {string} stores the client secret of the service account {string} only as its hash",
  async function (this: PlatformWorld, tenant: string, alias: string) {
    const secret = this.values.get(`${alias}.secret`) ?? "";
    const credentialId = this.values.get(`${alias}.credentialId`) ?? "";
    const rows = await queryAsTenant(
      { url: applicationUrl(this), tenantId: requireTenant(this, tenant).id },
      (transaction) =>
        transaction<
          { secretHash: string; row: string }[]
        >`select secret_hash as "secretHash", row_to_json(t)::text as row from platform.identity_service_account_credential t where id = ${credentialId}`,
    );
    equal(rows.length, 1);
    equal(rows[0]?.secretHash, createHash("sha256").update(secret, "utf8").digest("base64url"));
    ok(!(rows[0]?.row ?? "").includes(secret), "The client secret is stored in plain text.");
  },
);

Then(
  "tenant {string} stores the access token {string} only as its hash",
  async function (this: PlatformWorld, tenant: string, alias: string) {
    const token = this.values.get(`${alias}.token`) ?? "";
    const hash = createHash("sha256").update(token, "utf8").digest("base64url");
    const rows = await queryAsTenant(
      { url: applicationUrl(this), tenantId: requireTenant(this, tenant).id },
      (transaction) =>
        transaction<
          { row: string }[]
        >`select row_to_json(t)::text as row from platform.identity_service_account_token t where token_hash = ${hash}`,
    );
    equal(rows.length, 1);
    ok(!(rows[0]?.row ?? "").includes(token), "The access token is stored in plain text.");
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

/** The events of a type in the outbox of a tenant, by id (an event is queued once per event target), with the product each is about. */
async function eventsOfTypeIn(
  world: PlatformWorld,
  input: { readonly tenant: string; readonly type: string },
): Promise<{ id: string; productId: string | null }[]> {
  const tenantId = requireTenant(world, input.tenant).id;
  const rows = await useDatabase(
    superuserUrl(world),
    (sql) =>
      sql<
        { id: string; productId: string | null }[]
      >`select distinct payload->'event'->>'id' as id, payload->'event'->'data'->>'productId' as "productId" from platform.outbox_message where tenant_id = ${tenantId} and payload->'event'->>'type' = ${input.type}`,
  );
  return [...rows];
}

Then(
  "the outbox of tenant {string} holds no {string} event",
  async function (this: PlatformWorld, tenant: string, type: string) {
    deepStrictEqual(await eventsOfTypeIn(this, { tenant, type }), []);
  },
);

Then(
  "the outbox of tenant {string} holds exactly one {string} event about each of the products {string}",
  async function (this: PlatformWorld, tenant: string, type: string, list: string) {
    const products = list.split(",").map((name) => name.trim());
    const events = await eventsOfTypeIn(this, { tenant, type });
    deepStrictEqual(
      events.map((event) => event.productId).toSorted((a, b) => (a ?? "").localeCompare(b ?? "")),
      products.toSorted((a, b) => a.localeCompare(b)),
    );
  },
);

Then(
  "the tenant {string} has {int} enabled products",
  async function (this: PlatformWorld, tenant: string, count: number) {
    const tenantId = requireTenant(this, tenant).id;
    const [row] = await useDatabase(
      superuserUrl(this),
      (sql) =>
        sql<
          { count: number }[]
        >`select count(*)::int as count from platform.registry_enabled_product where tenant_id = ${tenantId}`,
    );
    equal(row?.count, count);
  },
);

Then("the outbox of tenant {string} is worked off", async function (this: PlatformWorld, alias: string) {
  const tenantId = requireTenant(this, alias).id;
  await waitUntil(
    async () => {
      const [row] = await useDatabase(
        superuserUrl(this),
        (sql) =>
          sql<
            { pending: number }[]
          >`select count(*)::int as pending from platform.outbox_message where tenant_id = ${tenantId} and status = 'pending'`,
      );
      return row?.pending === 0 ? true : undefined;
    },
    { timeoutMs: 20_000, description: `the outbox of ${alias} to be worked off` },
  );
});

/** The events of a type in the outbox of a tenant of the scenario, or of a tenant a request created (its id), once each, with actor and time. */
async function eventsWithActorIn(
  world: PlatformWorld,
  input: { readonly tenant: string; readonly type: string },
): Promise<{ id: string; actor: { type: string; id?: string }; occurredAt: string }[]> {
  const tenantId = world.tenants.get(input.tenant)?.id ?? interpolate(input.tenant, world.values);
  const events = await useDatabase(
    superuserUrl(world),
    (sql) =>
      sql<
        { id: string; actor: { type: string; id?: string }; occurredAt: string }[]
      >`select distinct payload->'event'->>'id' as id, payload->'event'->'actor' as actor, payload->'event'->>'occurredAt' as "occurredAt" from platform.outbox_message where tenant_id = ${tenantId} and payload->'event'->>'type' = ${input.type}`,
  );
  return [...events];
}

/** Asserts that the time of an event is a recent RFC 3339 time. */
function assertRecent(event: { occurredAt: string }, type: string): void {
  const age = Date.now() - Date.parse(event.occurredAt);
  ok(age >= -60_000 && age < 600_000, `The time of ${type} is ${event.occurredAt}.`);
}

Then(
  "the outbox of tenant {string} holds {int} {string} event(s) by the operator {string} with a time",
  async function (this: PlatformWorld, tenant: string, count: number, type: string, operator: string) {
    const events = await eventsWithActorIn(this, { tenant, type });
    equal(events.length, count, `The outbox holds ${events.length} ${type} events, not ${count}.`);
    const [session] = await useDatabase(
      superuserUrl(this),
      (sql) =>
        sql<
          { id: string }[]
        >`select distinct subject_id as id from platform.identity_session where principal_type = 'operator' and email = ${interpolate(operator, this.values)}`,
    );
    ok(session !== undefined, `${operator} has no operator session.`);
    for (const event of events) {
      equal(event.actor.id, session.id, `The actor of ${type} is ${event.actor.id ?? "missing"}.`);
      assertRecent(event, type);
    }
  },
);

Then(
  "the outbox of tenant {string} holds {int} {string} event(s) by the system with a time",
  async function (this: PlatformWorld, tenant: string, count: number, type: string) {
    const events = await eventsWithActorIn(this, { tenant, type });
    equal(events.length, count, `The outbox holds ${events.length} ${type} events, not ${count}.`);
    for (const event of events) {
      equal(event.actor.type, "system", `The actor of ${type} is ${event.actor.type}.`);
      assertRecent(event, type);
    }
  },
);

/** The rows the identity module holds for an operator: open sessions, authenticator apps, recovery codes. */
async function identityRowsOfOperator(
  world: PlatformWorld,
  operatorId: string,
): Promise<{ sessions: number; factors: number; recoveryCodes: number }> {
  return useDatabase(superuserUrl(world), async (sql) => {
    const [sessions] = await sql<
      { count: number }[]
    >`select count(*)::int as count from platform.identity_session where subject_id = ${operatorId} and revoked_at is null`;
    const [factors] = await sql<
      { count: number }[]
    >`select count(*)::int as count from platform.identity_mfa_factor where subject_id = ${operatorId}`;
    const [recoveryCodes] = await sql<
      { count: number }[]
    >`select count(*)::int as count from platform.identity_recovery_code where subject_id = ${operatorId}`;
    return {
      sessions: sessions?.count ?? 0,
      factors: factors?.count ?? 0,
      recoveryCodes: recoveryCodes?.count ?? 0,
    };
  });
}

Then(
  "the operator {string} has an open session, an authenticator app and recovery codes",
  async function (this: PlatformWorld, alias: string) {
    const rows = await identityRowsOfOperator(this, interpolate(`{${alias}.operatorId}`, this.values));
    ok(rows.sessions > 0 && rows.factors > 0 && rows.recoveryCodes > 0, JSON.stringify(rows));
  },
);

Then(
  "the operator {string} has no open session, no authenticator app and no recovery code",
  async function (this: PlatformWorld, alias: string) {
    const rows = await identityRowsOfOperator(this, interpolate(`{${alias}.operatorId}`, this.values));
    deepStrictEqual(rows, { sessions: 0, factors: 0, recoveryCodes: 0 });
  },
);

Then(
  "the outbox of tenant {string} comes to hold {int} {string} events",
  async function (this: PlatformWorld, tenant: string, count: number, type: string) {
    await waitUntil(
      async () => ((await eventsWithActorIn(this, { tenant, type })).length === count ? true : undefined),
      { timeoutMs: 10_000, description: `${count} ${type} events in the outbox of ${tenant}` },
    );
  },
);
