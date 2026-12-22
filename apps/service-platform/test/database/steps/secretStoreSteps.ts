/**
 * @file Database steps about the secret store: what its rows hold, whom
 * they are visible to, and that the final deletion of a tenant takes them
 * and the keys of the tenant.
 */
import { createUuidV7 } from "@fundusstack/core";
import { postgresUrl, queryAsTenant, useDatabase, waitUntil } from "@fundusstack/testing";
import { equal, ok } from "node:assert/strict";
import { Given, Then, When } from "@cucumber/cucumber";
import { applicationUrl } from "../../support/database/applicationUrl.ts";
import { superuserUrl } from "../../support/database/superuserUrl.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { testProducts } from "../../support/service/testProducts.ts";
import { requireTenant } from "../../support/requireTenant.ts";

/** The superuser's connection URL to the PostgreSQL of the scenario's fresh installation. */
function installationUrl(world: PlatformWorld): string {
  const postgres = world.installation?.postgres;
  ok(postgres !== undefined, "The scenario has no installation of its own: add Given a fresh installation.");
  return postgresUrl({ endpoint: postgres, role: postgres.superuser });
}

When(
  "the encrypted value of the secret {string} is copied to the secret {string}",
  async function (this: PlatformWorld, from: string, to: string) {
    const [source, target] = [this.values.get(from) ?? "", this.values.get(to) ?? ""];
    await useDatabase(
      superuserUrl(this),
      (sql) =>
        sql`update platform.secrets_secret target set value = source.value, data_key = source.data_key
          from platform.secrets_secret source where source.id = ${source} and target.id = ${target}`,
    );
  },
);

Then(
  "a transaction of tenant {string} sees {int} secret(s) of tenant {string}",
  async function (this: PlatformWorld, reader: string, count: number, owner: string) {
    const ownerId = requireTenant(this, owner).id;
    const [row] = await queryAsTenant(
      { url: applicationUrl(this), tenantId: requireTenant(this, reader).id },
      (transaction) =>
        transaction<
          { count: number }[]
        >`select count(*)::int as count from platform.secrets_secret where tenant_id = ${ownerId}`,
    );
    equal(row?.count, count);
  },
);

Given(
  "the database of that installation holds a folder, a secret, and a right and a binding of the service {string} of tenant {string}",
  async function (this: PlatformWorld, service: string, alias: string) {
    const tenantId = requireTenant(this, alias).id;
    const [root, folder, secret, source] = [createUuidV7(), createUuidV7(), createUuidV7(), createUuidV7()];
    await useDatabase(installationUrl(this), async (sql) => {
      await sql`insert into platform.secrets_folder (tenant_id, id, parent_id, path) values (${tenantId}, ${root}, null, '/'), (${tenantId}, ${folder}, ${root}, '/payments')`;
      await sql`insert into platform.secrets_source (tenant_id, id, slug, name, url) values (${tenantId}, ${source}, 'vault', 'Vault', 'https://vault.example.com')`;
      await sql`insert into platform.secrets_folder (tenant_id, id, parent_id, path, source_id, source_path) values (${tenantId}, ${createUuidV7()}, ${root}, '/vault', ${source}, '/')`;
      await sql`insert into platform.secrets_folder_grant (tenant_id, id, folder_id, "right", subject_type, subject_id) values (${tenantId}, ${createUuidV7()}, ${folder}, 'list', 'service_account', ${service})`;
      await sql`insert into platform.secrets_secret (tenant_id, id, folder_id, name, value, data_key, value_hmac) values (${tenantId}, ${secret}, ${folder}, 'DB_PASSWORD', 'ciphertext', 'ciphertext', 'hmac')`;
      await sql`insert into platform.secrets_binding (tenant_id, id, folder_id, secret_id, consumer) values (${tenantId}, ${createUuidV7()}, ${folder}, ${secret}, ${service})`;
      await sql`insert into platform.secrets_hmac_key (tenant_id, key) values (${tenantId}, 'ciphertext')`;
    });
  },
);

When(
  "every service confirmed in the database of that installation that it deleted the data of tenant {string}",
  async function (this: PlatformWorld, alias: string) {
    const tenantId = requireTenant(this, alias).id;
    const services = testProducts("").map((product) => String(product["slug"]));
    await useDatabase(installationUrl(this), async (sql) => {
      for (const service of services) {
        await sql`insert into platform.tenancy_deletion_confirmation (tenant_id, id, service, confirmed_at) values (${tenantId}, ${createUuidV7()}, ${service}, now()) on conflict (tenant_id, service) do update set confirmed_at = now()`;
      }
      await sql`update platform.tenancy_deletion_confirmation set confirmed_at = now() where tenant_id = ${tenantId}`;
    });
  },
);

Then(
  "the database of that installation soon holds no row of tenant {string}",
  async function (this: PlatformWorld, alias: string) {
    const tenantId = requireTenant(this, alias).id;
    const tables = (): Promise<string[]> =>
      useDatabase(installationUrl(this), async (sql) => {
        const names = await sql<
          { name: string }[]
        >`select table_name as name from information_schema.columns where table_schema = 'platform' and column_name = 'tenant_id' order by table_name`;
        const holding: string[] = [];
        for (const { name } of names) {
          const rows =
            await sql`select 1 from platform.${sql(name)} where tenant_id::text = ${tenantId} limit 1`;
          if (rows.length > 0) holding.push(name);
        }
        return holding;
      });
    await waitUntil(async () => ((await tables()).length === 0 ? true : undefined), {
      timeoutMs: 20_000,
      intervalMs: 500,
      description: `the rows of ${alias} to be deleted`,
    });
  },
);

Then(
  "the database of that installation soon holds no right and no binding of the service {string}",
  async function (this: PlatformWorld, service: string) {
    const count = (): Promise<number> =>
      useDatabase(installationUrl(this), async (sql) => {
        const [row] = await sql<{ count: number }[]>`select (
          (select count(*) from platform.secrets_folder_grant where subject_id = ${service}) +
          (select count(*) from platform.secrets_binding where consumer = ${service})
        )::int as count`;
        return row?.count ?? 0;
      });
    await waitUntil(async () => ((await count()) === 0 ? true : undefined), {
      timeoutMs: 20_000,
      intervalMs: 500,
      description: `the access of ${service} to end`,
    });
  },
);
