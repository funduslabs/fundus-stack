import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { createVaultSecretProvider, type VaultConfig, vaultConfigSchema } from "@fundusstack/secrets-vault";
import type { FakeVaultAnswer } from "./interfaces/FakeVaultAnswer.ts";
import type { FakeVaultRequest } from "./interfaces/FakeVaultRequest.ts";

/** Answers the requests to the fake Vaults; a request no fake answers fails the test. */
const server = setupServer();
beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

/** The port of the next fake Vault, so that each one has an address of its own. */
let nextPort = 8200;

/** Serves a fake Vault on a localhost address of its own and returns that address and the requests it got. */
function fakeVault(answer: (request: FakeVaultRequest) => FakeVaultAnswer): {
  address: string;
  received: FakeVaultRequest[];
} {
  const received: FakeVaultRequest[] = [];
  const address = `http://localhost:${nextPort++}`;
  server.use(
    http.all(`${address}/*`, async ({ request }) => {
      const text = await request.text();
      const { pathname, search } = new URL(request.url);
      const entry = {
        method: request.method,
        url: `${pathname}${search}`,
        headers: Object.fromEntries(request.headers),
        body: text === "" ? undefined : JSON.parse(text),
      };
      received.push(entry);
      const { status, body, headers, stall, failBody } = answer(entry);
      const init = { status, headers: { "Content-Type": "application/json", ...headers } };
      if (stall === true) {
        await new Promise((resolve) => request.signal.addEventListener("abort", resolve));
        return HttpResponse.error();
      }
      if (failBody !== undefined) {
        const stream = new ReadableStream<Uint8Array>({ start: (controller) => controller.error(failBody) });
        return new HttpResponse(stream, init);
      }
      return new HttpResponse(body === undefined ? null : JSON.stringify(body), init);
    }),
  );
  return { address, received };
}

/** An address whose every request fails as if Vault could not be reached. */
function unreachableVault(): string {
  const address = `http://localhost:${nextPort++}`;
  server.use(http.all(`${address}/*`, () => HttpResponse.error()));
  return address;
}

/** A KV v2 read answer. */
function kvAnswer(data: Record<string, unknown>, version = 1) {
  return { status: 200, body: { data: { data, metadata: { version } } } };
}

/** A parsed configuration for the fake Vault. */
function configFor(address: string, overrides: Record<string, unknown> = {}): VaultConfig {
  return vaultConfigSchema.parse({
    address,
    auth: { method: "token", token: "s.static" },
    tenants: "*",
    mounts: { secret: { kind: "kv", pathPrefix: "fundus/{tenantId}/" }, database: { kind: "dynamic" } },
    ...overrides,
  });
}

describe("vaultConfigSchema", () => {
  it("fills in defaults", () => {
    const config = vaultConfigSchema.parse({
      address: "https://vault.example.com:8200/",
      auth: { method: "kubernetes", role: "gateway" },
      tenants: ["ten_a"],
      mounts: { secret: { kind: "kv" } },
    });
    expect(config).toMatchObject({
      address: "https://vault.example.com:8200",
      auth: {
        method: "kubernetes",
        mount: "kubernetes",
        jwtFile: "/var/run/secrets/kubernetes.io/serviceaccount/token",
      },
      cacheTtl: 30_000,
      timeout: 10_000,
    });
    expect(
      vaultConfigSchema.parse({
        address: "https://v",
        auth: { method: "approle", roleId: "r", secretId: "s" },
        tenants: "*",
        mounts: { secret: { kind: "kv" } },
        cacheTtl: "0s",
      }),
    ).toMatchObject({ auth: { mount: "approle" }, cacheTtl: 0 });
  });

  it("refuses plain HTTP to other hosts, credentials in the URL, unknown mount names and no mounts", () => {
    const base = {
      auth: { method: "token", token: "s.secret-token" },
      tenants: "*",
      mounts: { secret: { kind: "kv" } },
    };
    for (const config of [
      { ...base, address: "http://vault.example.com:8200" },
      { ...base, address: "https://user:pass@vault.example.com" },
      { ...base, address: "https://vault.example.com?x=1" },
      { ...base, address: "https://v", mounts: { "../sys": { kind: "kv" } } },
      { ...base, address: "https://v", mounts: {} },
      { ...base, address: "https://v", mounts: { secret: { kind: "kv", pathPrefix: "no-slash" } } },
      { ...base, address: "https://v", mounts: { secret: { kind: "kv", pathPrefix: "../" } } },
      { ...base, address: "https://v", tenants: [] },
    ]) {
      const result = vaultConfigSchema.safeParse(config);
      expect(result.success).toBe(false);
      expect(JSON.stringify(result.error)).not.toContain("s.secret-token");
    }
    expect(vaultConfigSchema.safeParse({ ...base, address: "http://localhost:8200" }).success).toBe(true);
    expect(vaultConfigSchema.safeParse({ ...base, address: "https://v", timeout: "50d" }).success).toBe(
      false,
    );
    expect(vaultConfigSchema.safeParse({ ...base, address: "https://v", timeout: "0s" }).success).toBe(false);
  });
});

describe("createVaultSecretProvider against a fake Vault", () => {
  it("logs in with Kubernetes auth, reading the service account token file at login", async () => {
    const directory = await mkdtemp(join(tmpdir(), "vault-k8s-"));
    const jwtFile = join(directory, "token");
    await writeFile(jwtFile, "jwt-1\n");
    const vault = fakeVault((request) =>
      request.url === "/v1/auth/k8s/login"
        ? { status: 200, body: { auth: { client_token: "s.k8s", lease_duration: 3600 } } }
        : kvAnswer({ token: "value" }, 4),
    );
    const provider = createVaultSecretProvider(
      configFor(vault.address, {
        namespace: "team-a",
        auth: { method: "kubernetes", mount: "k8s", role: "gateway", jwtFile },
      }),
    );
    await expect(
      provider.resolve(
        { scheme: "vault", mount: "secret", path: "fundus/ten_a/github", field: "token" },
        { tenantId: "ten_a" },
      ),
    ).resolves.toEqual({ value: "value", version: "4" });
    const [login, read] = vault.received;
    expect(login).toMatchObject({ method: "POST", body: { role: "gateway", jwt: "jwt-1" } });
    expect(login?.headers["x-vault-namespace"]).toBe("team-a");
    expect(read).toMatchObject({ method: "GET", url: "/v1/secret/data/fundus/ten_a/github" });
    expect(read?.headers["x-vault-token"]).toBe("s.k8s");
  });

  it("logs in again once when Vault calls a token from a login invalid", async () => {
    let logins = 0;
    const vault = fakeVault((request) => {
      if (request.url.startsWith("/v1/auth/")) {
        logins += 1;
        return { status: 200, body: { auth: { client_token: `s.${logins}`, lease_duration: 0 } } };
      }
      return request.headers["x-vault-token"] === "s.1"
        ? {
            status: 403,
            body: { errors: ["2 errors occurred:\n\t* permission denied\n\t* invalid token\n\n"] },
          }
        : kvAnswer({ a: "b" });
    });
    const provider = createVaultSecretProvider(
      configFor(vault.address, {
        auth: { method: "approle", roleId: "role", secretId: "sid" },
        cacheTtl: "0s",
      }),
    );
    const reference = { scheme: "vault", mount: "secret", path: "fundus/ten_a/x", field: "a" } as const;
    await expect(provider.resolve(reference, { tenantId: "ten_a" })).resolves.toMatchObject({ value: "b" });
    await expect(provider.resolve(reference, { tenantId: "ten_a" })).resolves.toMatchObject({ value: "b" });
    expect(logins).toBe(2);
    expect(vault.received[0]?.body).toEqual({ role_id: "role", secret_id: "sid" });
  });

  it("does not log in again on a plain policy denial", async () => {
    let logins = 0;
    const vault = fakeVault((request) => {
      if (request.url.startsWith("/v1/auth/")) {
        logins += 1;
        return { status: 200, body: { auth: { client_token: "s.1", lease_duration: 600 } } };
      }
      return { status: 403, body: { errors: ["1 error occurred:\n\t* permission denied\n\n"] } };
    });
    const provider = createVaultSecretProvider(
      configFor(vault.address, { auth: { method: "approle", roleId: "role", secretId: "sid" } }),
    );
    await expect(
      provider.resolve(
        { scheme: "vault", mount: "secret", path: "fundus/ten_a/x", field: "a" },
        { tenantId: "ten_a" },
      ),
    ).rejects.toMatchObject({ code: "secret_forbidden", status: 403 });
    expect(logins).toBe(1);
    expect(vault.received).toHaveLength(2);
  });

  it("caches KV secrets per tenant until the TTL is over", async () => {
    let reads = 0;
    const vault = fakeVault(() => {
      reads += 1;
      return kvAnswer({ a: `v${reads}` }, reads);
    });
    const provider = createVaultSecretProvider(
      configFor(vault.address, { mounts: { secret: { kind: "kv" } }, cacheTtl: "2s" }),
    );
    const reference = { scheme: "vault", mount: "secret", path: "shared", field: "a" } as const;
    await expect(provider.resolve(reference, { tenantId: "ten_a" })).resolves.toMatchObject({ value: "v1" });
    await expect(provider.resolve(reference, { tenantId: "ten_b" })).resolves.toMatchObject({ value: "v2" });
    await expect(provider.resolve(reference, { tenantId: "ten_a" })).resolves.toMatchObject({ value: "v1" });
    await new Promise((resolve) => setTimeout(resolve, 2100));
    await expect(provider.resolve(reference, { tenantId: "ten_a" })).resolves.toMatchObject({ value: "v3" });
    expect(reads).toBe(3);
  });

  it("checks tenants, mounts and path prefixes before calling Vault", async () => {
    const vault = fakeVault(() => kvAnswer({ a: "b" }));
    const provider = createVaultSecretProvider(configFor(vault.address, { tenants: ["ten_a", "ten_b"] }));
    for (const [text, tenantId] of [
      ["vault://secret/fundus/ten_a/x#a", "ten_c"],
      ["vault://secret/fundus/ten_a/x#a", "ten_b"],
      ["vault://secret/other/x#a", "ten_a"],
      ["vault://cubbyhole/fundus/ten_a/x#a", "ten_a"],
      ["vault://constructor/fundus/ten_a/x#a", "ten_a"],
    ] as const) {
      const [, mount = "", path = "", field = ""] = /^vault:\/\/([^/]+)\/(.+)#(.+)$/.exec(text) ?? [];
      await expect(
        provider.resolve({ scheme: "vault", mount, path, field }, { tenantId }),
      ).rejects.toMatchObject({
        code: "secret_forbidden",
        status: 403,
      });
    }
    await expect(
      provider.resolve(
        { scheme: "vault", mount: "secret", path: "fundus/../x", field: "a" },
        { tenantId: "ten_a" },
      ),
    ).rejects.toMatchObject({ code: "invalid_secret_reference" });
    expect(vault.received).toHaveLength(0);
  });

  it("guards lease operations by tenant, mount and path", async () => {
    const vault = fakeVault((request) =>
      request.url === "/v1/sys/leases/renew"
        ? { status: 400, body: { errors: ["lease not found"] } }
        : { status: 204 },
    );
    const provider = createVaultSecretProvider(
      configFor(vault.address, {
        tenants: ["ten_a", "ten_b"],
        mounts: {
          secret: { kind: "kv" },
          database: { kind: "dynamic", pathPrefix: "creds/{tenantId}/" },
          aws: { kind: "dynamic" },
        },
      }),
    );
    for (const [leaseId, tenantId, code] of [
      ["database/creds/ten_a/role/abc", "ten_b", "secret_forbidden"],
      ["database/creds/ten_a/abc", "ten_a", "secret_forbidden"],
      ["secret/creds/ten_a/role/abc", "ten_a", "secret_forbidden"],
      ["aws/creds/role/abc", "ten_a", "secret_forbidden"],
      ["database/creds/../x", "ten_a", "secret_lease_invalid"],
    ] as const) {
      await expect(provider.revokeLease({ leaseId }, { tenantId })).rejects.toMatchObject({ code });
    }
    expect(vault.received).toHaveLength(0);
    await provider.revokeLease({ leaseId: "database/creds/ten_a/role/abc" }, { tenantId: "ten_a" });
    expect(vault.received[0]).toMatchObject({
      method: "PUT",
      url: "/v1/sys/leases/revoke",
      body: { lease_id: "database/creds/ten_a/role/abc" },
    });
    await expect(
      provider.renewLease({ leaseId: "database/creds/ten_a/role/abc" }, { tenantId: "ten_a" }),
    ).rejects.toMatchObject({ code: "secret_lease_invalid", status: 409 });
  });

  it("binds leases on a shared path to the tenant they were issued to and caps them at the token's end", async () => {
    const vault = fakeVault((request) => {
      if (request.url.startsWith("/v1/auth/")) {
        return { status: 200, body: { auth: { client_token: "s.1", lease_duration: 30 } } };
      }
      if (request.url === "/v1/aws/creds/role") {
        return {
          status: 200,
          body: {
            lease_id: "aws/creds/role/1",
            lease_duration: 3600,
            renewable: true,
            data: { access_key: "k" },
          },
        };
      }
      if (request.url === "/v1/sys/leases/renew") {
        return { status: 200, body: { lease_id: "aws/creds/role/1", lease_duration: 3600, renewable: true } };
      }
      return { status: 204 };
    });
    const provider = createVaultSecretProvider(
      configFor(vault.address, {
        auth: { method: "approle", roleId: "role", secretId: "sid" },
        tenants: ["ten_a", "ten_b"],
        mounts: { aws: { kind: "dynamic" } },
      }),
    );
    const { lease } = await provider.readDynamicSecret(
      { mount: "aws", path: "creds/role" },
      { tenantId: "ten_a" },
    );
    expect(lease.expiresAt.getTime()).toBeLessThanOrEqual(Date.now() + 30_000);
    await expect(provider.revokeLease({ leaseId: lease.id }, { tenantId: "ten_b" })).rejects.toMatchObject({
      code: "secret_forbidden",
    });
    await expect(provider.renewLease({ leaseId: lease.id }, { tenantId: "ten_b" })).rejects.toMatchObject({
      code: "secret_forbidden",
    });
    const renewed = await provider.renewLease({ leaseId: lease.id }, { tenantId: "ten_a" });
    expect(renewed.expiresAt.getTime()).toBeLessThanOrEqual(Date.now() + 30_000);
    await provider.revokeLease({ leaseId: lease.id }, { tenantId: "ten_a" });
    await expect(provider.revokeLease({ leaseId: lease.id }, { tenantId: "ten_a" })).rejects.toMatchObject({
      code: "secret_forbidden",
    });
  });

  it("revokes the lease of a dynamic secret that lacks the requested field", async () => {
    const vault = fakeVault((request) =>
      request.url === "/v1/sys/leases/revoke"
        ? { status: 204 }
        : {
            status: 200,
            body: {
              lease_id: "database/creds/ro/1",
              lease_duration: 60,
              renewable: true,
              data: { username: "u" },
            },
          },
    );
    const provider = createVaultSecretProvider(configFor(vault.address));
    await expect(
      provider.resolve(
        { scheme: "vault", mount: "database", path: "creds/ro", field: "nope" },
        { tenantId: "ten_a" },
      ),
    ).rejects.toMatchObject({ code: "secret_field_missing" });
    expect(vault.received.map((request) => request.url)).toEqual([
      "/v1/database/creds/ro",
      "/v1/sys/leases/revoke",
    ]);
  });

  it("maps Vault failures to FundusErrors without Vault's error text", async () => {
    const vault = fakeVault((request) =>
      request.url.includes("redirect")
        ? { status: 307, headers: { Location: "http://127.0.0.2/" } }
        : { status: 503, body: { errors: ["Vault is sealed s.leaked"] } },
    );
    const provider = createVaultSecretProvider(
      configFor(vault.address, { tenants: "*", mounts: { secret: { kind: "kv" } } }),
    );
    const failure = await provider
      .resolve({ scheme: "vault", mount: "secret", path: "x", field: "a" }, { tenantId: "ten_a" })
      .catch((error: unknown) => error);
    expect(failure).toMatchObject({ code: "secret_provider_unavailable", status: 503 });
    expect(JSON.stringify(failure) + String(failure)).not.toContain("s.leaked");
    await expect(
      provider.resolve(
        { scheme: "vault", mount: "secret", path: "redirect", field: "a" },
        { tenantId: "ten_a" },
      ),
    ).rejects.toMatchObject({ code: "secret_provider_unavailable" });
    const stalling = fakeVault(() => ({ status: 200, stall: true }));
    const slow = createVaultSecretProvider(
      configFor(stalling.address, { mounts: { secret: { kind: "kv" } }, timeout: "200ms" }),
    );
    await expect(
      slow.resolve({ scheme: "vault", mount: "secret", path: "x", field: "a" }, { tenantId: "ten_a" }),
    ).rejects.toMatchObject({ code: "secret_provider_unavailable", details: { timedOut: true } });
    const unreachable = createVaultSecretProvider(
      configFor(unreachableVault(), { mounts: { secret: { kind: "kv" } } }),
    );
    await expect(
      unreachable.resolve({ scheme: "vault", mount: "secret", path: "x", field: "a" }, { tenantId: "ten_a" }),
    ).rejects.toMatchObject({ code: "secret_provider_unavailable" });
  });

  it("refuses a token a header cannot carry, without repeating it or the transport error", async () => {
    const vault = fakeVault(() => kvAnswer({ a: "b" }));
    const provider = createVaultSecretProvider(
      configFor(vault.address, { auth: { method: "token", token: "s.leaked\nX-Injected: 1" } }),
    );
    const failure = await provider
      .resolve(
        { scheme: "vault", mount: "secret", path: "fundus/ten_a/x", field: "a" },
        { tenantId: "ten_a" },
      )
      .catch((error: unknown) => error);
    expect(failure).toMatchObject({ code: "invalid_config" });
    expect((failure as Error).cause).toBeUndefined();
    expect(JSON.stringify(failure) + String(failure) + (failure as Error).stack).not.toContain("s.leaked");
    expect(vault.received).toHaveLength(0);
  });

  it("never hands out a lease Vault returned twice, e.g. from a caching proxy", async () => {
    const vault = fakeVault(() => ({
      status: 200,
      body: {
        lease_id: "aws/creds/role/same",
        lease_duration: 60,
        renewable: true,
        data: { access_key: "k" },
      },
    }));
    const provider = createVaultSecretProvider(
      configFor(vault.address, { mounts: { aws: { kind: "dynamic" } } }),
    );
    const path = { mount: "aws", path: "creds/role" };
    await expect(provider.readDynamicSecret(path, { tenantId: "ten_a" })).resolves.toMatchObject({
      lease: { id: "aws/creds/role/same" },
    });
    await expect(provider.readDynamicSecret(path, { tenantId: "ten_b" })).rejects.toMatchObject({
      code: "secret_provider_rejected",
    });
    await expect(
      provider.revokeLease({ leaseId: "aws/creds/role/same" }, { tenantId: "ten_b" }),
    ).rejects.toMatchObject({ code: "secret_forbidden" });
  });

  it("refuses to issue more leases than it can track, keeping the live ones manageable", async () => {
    let issued = 0;
    const vault = fakeVault((request) => {
      if (request.url === "/v1/sys/leases/revoke") return { status: 204 };
      issued += 1;
      return {
        status: 200,
        body: { lease_id: `aws/creds/role/${issued}`, lease_duration: 60, renewable: true, data: { k: "v" } },
      };
    });
    const provider = createVaultSecretProvider(
      configFor(vault.address, { mounts: { aws: { kind: "dynamic" } }, maxLeases: 1 }),
    );
    const path = { mount: "aws", path: "creds/role" };
    const { lease } = await provider.readDynamicSecret(path, { tenantId: "ten_a" });
    await expect(provider.readDynamicSecret(path, { tenantId: "ten_b" })).rejects.toMatchObject({
      code: "secret_provider_unavailable",
    });
    expect(issued).toBe(1);
    await provider.revokeLease({ leaseId: lease.id }, { tenantId: "ten_a" });
    await expect(provider.readDynamicSecret(path, { tenantId: "ten_b" })).resolves.toMatchObject({
      lease: { id: "aws/creds/role/2" },
    });
  });

  it("drops the transport error, which may quote a header", async () => {
    const vault = fakeVault(() => ({
      status: 200,
      failBody: new TypeError("bad header X-Vault-Token: s.marker"),
    }));
    const provider = createVaultSecretProvider(configFor(vault.address));
    const failure = await provider
      .resolve(
        { scheme: "vault", mount: "secret", path: "fundus/ten_a/x", field: "a" },
        { tenantId: "ten_a" },
      )
      .catch((error: unknown) => error);
    expect(failure).toMatchObject({ code: "secret_provider_unavailable" });
    expect((failure as Error).cause).toBeUndefined();
    expect(JSON.stringify(failure) + String(failure) + (failure as Error).stack).not.toContain("s.marker");
  });
});
