import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  createServiceDatabase,
  type IPostgresEndpoint,
  postgresUrl,
  queryAsTenant,
  type IStartedContainer,
  startPostgres,
  useDatabase,
} from "@fundusstack/testing-sdk/environment";

/** Starting a container can take a while on a cold Docker. */
const CONTAINER_TIMEOUT = 120_000;

let postgres: IStartedContainer<IPostgresEndpoint>;

beforeAll(async () => {
  postgres = await startPostgres({ database: "service" });
}, CONTAINER_TIMEOUT);

afterAll(async () => {
  await postgres?.container.stop();
});

/** The attributes of a role that matter for tenant isolation. */
async function attributesOf(user: string): Promise<Record<string, boolean>> {
  const [row] = await useDatabase(
    postgres.endpoint.url,
    (sql) => sql<{ rolsuper: boolean; rolbypassrls: boolean; rolcanlogin: boolean }[]>`
      select rolsuper, rolbypassrls, rolcanlogin from pg_roles where rolname = ${user}`,
  );
  return { ...row };
}

describe("startPostgres", () => {
  it("creates the service's database with an owner and an application role without BYPASSRLS", async () => {
    const { endpoint } = postgres;
    expect(endpoint.database).toBe("service");
    expect(endpoint.owner.user).toBe("service_owner");
    expect(endpoint.application.user).toBe("service_app");
    expect(await attributesOf("service_app")).toEqual({
      rolsuper: false,
      rolbypassrls: false,
      rolcanlogin: true,
    });
    expect(await attributesOf("service_owner")).toEqual({
      rolsuper: false,
      rolbypassrls: false,
      rolcanlogin: true,
    });
    const [current] = await useDatabase(
      postgresUrl({ endpoint, role: endpoint.application }),
      (sql) => sql<{ database: string }[]>`select current_database() as database`,
    );
    expect(current?.database).toBe("service");
  });
});

describe("createServiceDatabase", () => {
  it("lets the owner create a schema the application role may only use as granted", async () => {
    const product = await createServiceDatabase({ url: postgres.endpoint.url, database: "notes" });
    const endpoint = { ...postgres.endpoint, database: product.database };
    const ownerUrl = postgresUrl({ endpoint, role: product.owner });
    await useDatabase(ownerUrl, async (sql) => {
      await sql`create schema notes`;
      await sql`create table notes.notebook (tenant_id text not null, id text not null, primary key (tenant_id, id))`;
    });
    await expect(
      useDatabase(
        postgresUrl({ endpoint, role: product.application }),
        (sql) => sql`select * from notes.notebook`,
      ),
    ).rejects.toThrow(/permission denied/u);
  });

  it("refuses an unsafe name and leaves nothing behind when the roles exist", async () => {
    await expect(
      createServiceDatabase({ url: postgres.endpoint.url, database: "service.v2" }),
    ).rejects.toThrow(/must match/u);
    await expect(createServiceDatabase({ url: postgres.endpoint.url, database: "service" })).rejects.toThrow(
      /already exists/u,
    );
    await useDatabase(postgres.endpoint.url, async (sql) => {
      await sql`create role clash_app login`;
    });
    await expect(createServiceDatabase({ url: postgres.endpoint.url, database: "clash" })).rejects.toThrow(
      /already exists/u,
    );
    const left = await useDatabase(
      postgres.endpoint.url,
      (sql) => sql`
        select rolname as name from pg_roles where rolname = 'clash_owner'
        union all select datname from pg_database where datname = 'clash'`,
    );
    expect(left).toHaveLength(0);
  });
});

describe("queryAsTenant", () => {
  it("sets app.tenant_id for the transaction, so row-level security sees only that tenant", async () => {
    const product = await createServiceDatabase({ url: postgres.endpoint.url, database: "wiki" });
    const endpoint = { ...postgres.endpoint, database: product.database };
    await useDatabase(postgresUrl({ endpoint, role: product.owner }), async (sql) => {
      await sql.unsafe(`
        create schema wiki;
        create table wiki.page (tenant_id text not null, id text not null, primary key (tenant_id, id));
        alter table wiki.page enable row level security;
        alter table wiki.page force row level security;
        create policy tenant_isolation on wiki.page
          using (tenant_id = current_setting('app.tenant_id', true));
        grant usage on schema wiki to wiki_app;
        grant select on wiki.page to wiki_app;
        set app.tenant_id = '01900000-0001-7610-8000-000000000000';
        insert into wiki.page values ('01900000-0001-7610-8000-000000000000', 'pag_1');
        set app.tenant_id = '01900000-0001-7620-8000-000000000000';
        insert into wiki.page values ('01900000-0001-7620-8000-000000000000', 'pag_2');
      `);
    });
    const url = postgresUrl({ endpoint, role: product.application });
    const rows = await queryAsTenant(
      { url, tenantId: "01900000-0001-7610-8000-000000000000" },
      (transaction) => transaction`select id from wiki.page`,
    );
    expect(rows.map((row) => row["id"])).toEqual(["pag_1"]);
    const outside = await useDatabase(url, (sql) => sql`select id from wiki.page`);
    expect(outside).toHaveLength(0);
  });
});
