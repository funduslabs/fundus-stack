import {
  type IPostgresEndpoint,
  postgresUrl,
  type IStartedContainer,
  startPostgres,
  startVault,
  useDatabase,
  type IVaultEndpoint,
} from "@fundusstack/testing";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  createVaultSecretProvider,
  vaultConfigSchema,
  type VaultSecretProvider,
} from "@fundusstack/secrets-vault";

/** Starting containers can take a while on a cold Docker. */
const CONTAINER_TIMEOUT = 180_000;

/** The policy the provider's AppRole gets: read the KV and database paths, manage leases. */
const POLICY = `
path "secret/data/fundus/*" { capabilities = ["read"] }
path "database/creds/readonly" { capabilities = ["read"] }
path "sys/leases/renew" { capabilities = ["update"] }
path "sys/leases/revoke" { capabilities = ["update"] }
`;

let vault: IStartedContainer<IVaultEndpoint>;
let postgres: IStartedContainer<IPostgresEndpoint>;
let roleId: string;
let secretId: string;

/** Calls Vault as root to set it up; returns the JSON body. */
async function asRoot(method: string, path: string, body?: unknown): Promise<Record<string, any>> {
  const response = await fetch(`${vault.endpoint.url}/v1/${path}`, {
    method,
    headers: { "X-Vault-Token": vault.endpoint.rootToken, "Content-Type": "application/json" },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const text = await response.text();
  if (!response.ok) throw new Error(`${method} ${path}: ${response.status} ${text}`);
  return text === "" ? {} : JSON.parse(text);
}

/** A provider with AppRole auth for tenants `ten_a` and `ten_b`. */
function appRoleProvider(overrides: Record<string, unknown> = {}): VaultSecretProvider {
  return createVaultSecretProvider(
    vaultConfigSchema.parse({
      address: vault.endpoint.url,
      auth: { method: "approle", roleId, secretId },
      tenants: ["ten_a", "ten_b"],
      mounts: { secret: { kind: "kv", pathPrefix: "fundus/{tenantId}/" }, database: { kind: "dynamic" } },
      ...overrides,
    }),
  );
}

/** Whether PostgreSQL accepts a login. */
async function canLogIn(user: string, password: string): Promise<boolean> {
  const { host, port } = postgres.endpoint;
  const url = postgresUrl({ endpoint: { host, port, database: "postgres" }, role: { user, password } });
  return useDatabase(url, (sql) => sql`select 1`).then(
    () => true,
    () => false,
  );
}

beforeAll(async () => {
  [vault, postgres] = await Promise.all([startVault(), startPostgres({ database: "gateway" })]);
  await asRoot("POST", "secret/data/fundus/ten_a/github", { data: { token: "ghp_one" } });
  await asRoot("POST", "secret/data/fundus/ten_a/github", { data: { token: "ghp_two", user: "bot" } });

  await asRoot("PUT", "sys/policies/acl/gateway", { policy: POLICY });
  await asRoot("POST", "sys/auth/approle", { type: "approle" });
  await asRoot("POST", "auth/approle/role/gateway", { token_policies: ["gateway"], token_ttl: "10m" });
  await asRoot("POST", "auth/approle/role/short", {
    token_policies: ["gateway"],
    token_ttl: "20s",
    token_max_ttl: "20s",
  });
  roleId = (await asRoot("GET", "auth/approle/role/gateway/role-id")).data.role_id;
  secretId = (await asRoot("POST", "auth/approle/role/gateway/secret-id")).data.secret_id;

  const networks = postgres.container.getNetworkNames();
  const postgresHost = postgres.container.getIpAddress(networks[0] ?? "bridge");
  await asRoot("POST", "sys/mounts/database", { type: "database" });
  await asRoot("POST", "database/config/postgres", {
    plugin_name: "postgresql-database-plugin",
    connection_url: `postgresql://{{username}}:{{password}}@${postgresHost}:5432/postgres?sslmode=disable`,
    username: postgres.endpoint.superuser.user,
    password: postgres.endpoint.superuser.password,
    allowed_roles: ["readonly"],
  });
  await asRoot("POST", "database/roles/readonly", {
    db_name: "postgres",
    creation_statements: [
      `CREATE ROLE "{{name}}" WITH LOGIN PASSWORD '{{password}}' VALID UNTIL '{{expiration}}';`,
    ],
    default_ttl: "1m",
    max_ttl: "10m",
  });
}, CONTAINER_TIMEOUT);

afterAll(async () => {
  await Promise.all([vault?.container.stop(), postgres?.container.stop()]);
});

describe("KV v2", () => {
  it("reads the current version with AppRole login", async () => {
    const provider = appRoleProvider();
    await expect(
      provider.resolve(ref("secret", "fundus/ten_a/github", "token"), { tenantId: "ten_a" }),
    ).resolves.toEqual({
      value: "ghp_two",
      version: "2",
    });
  });

  it("reads a pinned version", async () => {
    const provider = appRoleProvider();
    await expect(
      provider.resolve(
        { ...ref("secret", "fundus/ten_a/github", "token"), version: 1 },
        { tenantId: "ten_a" },
      ),
    ).resolves.toEqual({ value: "ghp_one", version: "1" });
  });

  it("serves a cached value until the TTL is over, and fresh values without a cache", async () => {
    const cached = appRoleProvider({ cacheTtl: "10m" });
    const uncached = appRoleProvider({ cacheTtl: "0s" });
    const reference = ref("secret", "fundus/ten_a/rotating", "token");
    await asRoot("POST", "secret/data/fundus/ten_a/rotating", { data: { token: "first" } });
    await expect(cached.resolve(reference, { tenantId: "ten_a" })).resolves.toMatchObject({ value: "first" });
    await asRoot("POST", "secret/data/fundus/ten_a/rotating", { data: { token: "second" } });
    await expect(cached.resolve(reference, { tenantId: "ten_a" })).resolves.toMatchObject({ value: "first" });
    await expect(uncached.resolve(reference, { tenantId: "ten_a" })).resolves.toMatchObject({
      value: "second",
      version: "2",
    });
  });

  it("refuses another tenant's path, and reports missing secrets, fields and versions", async () => {
    const provider = appRoleProvider();
    await expect(
      provider.resolve(ref("secret", "fundus/ten_a/github", "token"), { tenantId: "ten_b" }),
    ).rejects.toMatchObject({
      code: "secret_forbidden",
    });
    await expect(
      provider.resolve(ref("secret", "fundus/ten_a/nothing", "token"), { tenantId: "ten_a" }),
    ).rejects.toMatchObject({
      code: "secret_not_found",
      status: 404,
    });
    await expect(
      provider.resolve(ref("secret", "fundus/ten_a/github", "nope"), { tenantId: "ten_a" }),
    ).rejects.toMatchObject({
      code: "secret_field_missing",
    });
    await expect(
      provider.resolve(
        { ...ref("secret", "fundus/ten_a/github", "token"), version: 9 },
        { tenantId: "ten_a" },
      ),
    ).rejects.toMatchObject({ code: "secret_not_found" });
  });

  it("works with token auth and fails a bad AppRole login without naming the secret id", async () => {
    const withToken = createVaultSecretProvider(
      vaultConfigSchema.parse({
        address: vault.endpoint.url,
        auth: { method: "token", token: vault.endpoint.rootToken },
        tenants: "*",
        mounts: { secret: { kind: "kv" } },
      }),
    );
    await expect(
      withToken.resolve(ref("secret", "fundus/ten_a/github", "user"), { tenantId: "ten_x" }),
    ).resolves.toMatchObject({
      value: "bot",
    });
    const wrongSecretId = "00000000-0000-0000-0000-000000000000";
    const failure = await appRoleProvider({ auth: { method: "approle", roleId, secretId: wrongSecretId } })
      .resolve(ref("secret", "fundus/ten_a/github", "token"), { tenantId: "ten_a" })
      .catch((error: unknown) => error);
    expect(failure).toMatchObject({ code: "secret_provider_auth_failed" });
    expect(JSON.stringify(failure) + String(failure)).not.toContain(wrongSecretId);
  });
});

describe("dynamic secrets", () => {
  it("issues database credentials under one lease, renews and revokes it", async () => {
    const provider = appRoleProvider();
    const { data, lease } = await provider.readDynamicSecret(
      { mount: "database", path: "creds/readonly" },
      { tenantId: "ten_a" },
    );
    const { username = "", password = "" } = data;
    expect(lease).toMatchObject({ renewable: true });
    expect(lease.id).toMatch(/^database\/creds\/readonly\//);
    expect(lease.expiresAt.getTime()).toBeGreaterThan(Date.now());
    expect(await canLogIn(username, password)).toBe(true);

    const renewed = await provider.renewLease(
      { leaseId: lease.id, increment: 5 * 60_000 },
      { tenantId: "ten_a" },
    );
    expect(renewed.id).toBe(lease.id);
    expect(renewed.expiresAt.getTime()).toBeGreaterThan(lease.expiresAt.getTime());

    for (const [other, tenantId] of [
      [provider, "ten_b"],
      [provider, "ten_c"],
      [appRoleProvider(), "ten_a"],
    ] as const) {
      await expect(other.revokeLease({ leaseId: lease.id }, { tenantId })).rejects.toMatchObject({
        code: "secret_forbidden",
      });
    }
    await provider.revokeLease({ leaseId: lease.id }, { tenantId: "ten_a" });
    expect(await canLogIn(username, password)).toBe(false);
    await expect(provider.renewLease({ leaseId: lease.id }, { tenantId: "ten_a" })).rejects.toMatchObject({
      code: "secret_forbidden",
    });
  });

  it("reports a lease to end no later than the login token that issued it", async () => {
    const shortRoleId = (await asRoot("GET", "auth/approle/role/short/role-id")).data.role_id;
    const shortSecretId = (await asRoot("POST", "auth/approle/role/short/secret-id")).data.secret_id;
    const provider = appRoleProvider({
      auth: { method: "approle", roleId: shortRoleId, secretId: shortSecretId },
    });
    const { lease } = await provider.readDynamicSecret(
      { mount: "database", path: "creds/readonly" },
      { tenantId: "ten_a" },
    );
    expect(lease.expiresAt.getTime()).toBeLessThanOrEqual(Date.now() + 20_000);
    const renewed = await provider.renewLease(
      { leaseId: lease.id, increment: 5 * 60_000 },
      { tenantId: "ten_a" },
    );
    expect(renewed.expiresAt.getTime()).toBeLessThanOrEqual(Date.now() + 20_000);
    await provider.revokeLease({ leaseId: lease.id }, { tenantId: "ten_a" });
  });

  it("resolves one field of a dynamic secret with its lease", async () => {
    const provider = appRoleProvider();
    const resolved = await provider.resolve(ref("database", "creds/readonly", "username"), {
      tenantId: "ten_b",
    });
    expect(resolved.value).toMatch(/^v-/);
    expect(resolved.lease).toMatchObject({ isRenewable: true });
    expect(resolved.expiresAt?.getTime()).toBeGreaterThan(Date.now());
    await provider.revokeLease({ leaseId: resolved.lease?.id ?? "" }, { tenantId: "ten_b" });
  });
});

/** A `vault://` reference. */
function ref(mount: string, path: string, field: string) {
  return { scheme: "vault", mount, path, field } as const;
}
