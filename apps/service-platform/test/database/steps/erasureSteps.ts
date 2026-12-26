/**
 * @file Database tests (policy 06 § 6.6) of the erasure of personal data:
 * what the tables of the schema still hold of a deleted user, and which
 * sessions and sign-ins the purge of expired ones keeps.
 */
import { Then, When } from "@cucumber/cucumber";
import { interpolate, waitUntil } from "@fundusstack/testing-sdk/steps";
import { useDatabase } from "@fundusstack/testing-sdk/environment";
import { deepStrictEqual, equal } from "node:assert/strict";
import { superuserUrl } from "../../support/database/superuserUrl.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";

/** The tables of the schema with a row whose JSON form contains the text, in any case. */
function tablesHolding(world: PlatformWorld, schema: string, text: string): Promise<string[]> {
  const needle = interpolate(text, world.values).toLowerCase();
  return useDatabase(superuserUrl(world), async (sql) => {
    const tables = await sql<
      { name: string }[]
    >`select tablename as name from pg_tables where schemaname = ${schema} order by tablename`;
    const holding: string[] = [];
    for (const { name } of tables) {
      const rows =
        await sql`select 1 from ${sql(schema)}.${sql(name)} t where strpos(lower(row_to_json(t)::text), ${needle}) > 0 limit 1`;
      if (rows.length > 0) holding.push(name);
    }
    return holding;
  });
}

Then(
  "the schema {string} holds {string} in the tables {string}",
  async function (this: PlatformWorld, schema: string, text: string, list: string) {
    deepStrictEqual(await tablesHolding(this, schema, text), list.split(", "));
  },
);

Then(
  "the schema {string} holds {string} in no table",
  async function (this: PlatformWorld, schema: string, text: string) {
    deepStrictEqual(await tablesHolding(this, schema, text), []);
  },
);

Then(
  "the user {string} has no authenticator app, recovery code or sign-in",
  async function (this: PlatformWorld, idText: string) {
    const id = interpolate(idText, this.values);
    const [row] = await useDatabase(
      superuserUrl(this),
      (sql) =>
        sql<{ count: number }[]>`select (
          (select count(*) from platform.identity_mfa_factor where subject_id = ${id}) +
          (select count(*) from platform.identity_recovery_code where subject_id = ${id}) +
          (select count(*) from platform.identity_sign_in where subject_id = ${id})
        )::int as count`,
    );
    equal(row?.count, 0);
  },
);

Then(
  "no session of the user {string} has a user agent or an IP address",
  async function (this: PlatformWorld, idText: string) {
    const id = interpolate(idText, this.values);
    const rows = await useDatabase(
      superuserUrl(this),
      (sql) =>
        sql<{ personal: boolean }[]>`select user_agent is not null or ip_address is not null as personal
          from platform.identity_session where subject_id = ${id}`,
    );
    deepStrictEqual([...new Set(rows.map((row) => row.personal))], [false]);
  },
);

When(
  "the sessions and sign-ins of the user {string} expired {int} days ago",
  async function (this: PlatformWorld, idText: string, days: number) {
    const id = interpolate(idText, this.values);
    const expiredAt = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
    await useDatabase(superuserUrl(this), async (sql) => {
      await sql`update platform.identity_session set expires_at = ${expiredAt} where subject_id = ${id}`;
      await sql`update platform.identity_sign_in set expires_at = ${expiredAt} where subject_id = ${id}`;
    });
  },
);

/** How many sessions and sign-ins the user still has. */
async function signInDataOf(
  world: PlatformWorld,
  idText: string,
): Promise<{ sessions: number; signIns: number }> {
  const id = interpolate(idText, world.values);
  const [row] = await useDatabase(
    superuserUrl(world),
    (sql) =>
      sql<{ sessions: number; signIns: number }[]>`select
        (select count(*)::int from platform.identity_session where subject_id = ${id}) as sessions,
        (select count(*)::int from platform.identity_sign_in where subject_id = ${id}) as "signIns"`,
  );
  return { sessions: row?.sessions ?? 0, signIns: row?.signIns ?? 0 };
}

Then(
  "the user {string} soon has no session and no sign-in",
  async function (this: PlatformWorld, idText: string) {
    await waitUntil(
      async () => {
        const left = await signInDataOf(this, idText);
        return left.sessions === 0 && left.signIns === 0 ? left : undefined;
      },
      { timeoutMs: 4_000, description: `the expired sessions and sign-ins of ${idText} to be deleted` },
    );
  },
);

Then(
  "the user {string} still has a session and a sign-in",
  async function (this: PlatformWorld, idText: string) {
    deepStrictEqual(await signInDataOf(this, idText), { sessions: 1, signIns: 1 });
  },
);
