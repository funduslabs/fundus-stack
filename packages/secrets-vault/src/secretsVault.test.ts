import { mkdtemp, writeFile } from "node:fs/promises";
import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { createVaultSecretProvider, type VaultConfig, vaultConfigSchema } from "./index.ts";

/** A request the fake Vault received. */
interface Received {
  readonly method: string;
  readonly url: string;
  readonly headers: IncomingMessage["headers"];
  readonly body: unknown;
}

/** Answers one request of the fake Vault. */
type Answer = (request: Received) => { status: number; body?: unknown; headers?: Record<string, string> };

let server: Server | undefined;

afterEach(async () => {
  await new Promise((resolve) => server?.close(resolve) ?? resolve(undefined));
  server = undefined;
});

/** Starts a fake Vault on 127.0.0.1 and returns its address and the requests it got. */
async function fakeVault(answer: Answer): Promise<{ address: string; received: Received[] }> {
  const received: Received[] = [];
  server = createServer((request: IncomingMessage, response: ServerResponse) => {
    let text = "";
    request.on("data", (chunk: Buffer) => (text += chunk.toString()));
    request.on("end", () => {
      const entry = {
        method: request.method ?? "",
        url: request.url ?? "",
        headers: request.headers,
        body: text === "" ? undefined : JSON.parse(text),
      };
      received.push(entry);
      const { status, body, headers } = answer(entry);
      response.writeHead(status, { "Content-Type": "application/json", ...headers });
      response.end(body === undefined ? "" : JSON.stringify(body));
    });
  });
  await new Promise<void>((resolve) => server?.listen(0, "127.0.0.1", resolve));
  return { address: `http://127.0.0.1:${(server.address() as AddressInfo).port}`, received };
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
  });
});

describe("createVaultSecretProvider against a fake Vault", () => {
  it("logs in with Kubernetes auth, reading the service account token file at login", async () => {
    const directory = await mkdtemp(join(tmpdir(), "vault-k8s-"));
    const jwtFile = join(directory, "token");
    await writeFile(jwtFile, "jwt-1\n");
    const vault = await fakeVault((request) =>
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

  it("logs in again once when Vault refuses a token from a login", async () => {
    let logins = 0;
    const vault = await fakeVault((request) => {
      if (request.url.startsWith("/v1/auth/")) {
        logins += 1;
        return { status: 200, body: { auth: { client_token: `s.${logins}`, lease_duration: 0 } } };
      }
      return request.headers["x-vault-token"] === "s.1"
        ? { status: 403, body: { errors: ["permission denied"] } }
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

  it("checks tenants, mounts and path prefixes before calling Vault", async () => {
    const vault = await fakeVault(() => kvAnswer({ a: "b" }));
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

  it("guards lease operations by tenant and mount", async () => {
    const vault = await fakeVault(() => ({ status: 204 }));
    const provider = createVaultSecretProvider(
      configFor(vault.address, {
        tenants: ["ten_a"],
        mounts: { secret: { kind: "kv" }, database: { kind: "dynamic", pathPrefix: "creds/{tenantId}/" } },
      }),
    );
    await expect(
      provider.revokeLease({ leaseId: "database/creds/ten_a/abc" }, { tenantId: "ten_b" }),
    ).rejects.toMatchObject({
      code: "secret_forbidden",
    });
    await expect(
      provider.revokeLease({ leaseId: "secret/creds/ten_a/abc" }, { tenantId: "ten_a" }),
    ).rejects.toMatchObject({
      code: "secret_forbidden",
    });
    await expect(
      provider.renewLease({ leaseId: "database/creds/../x" }, { tenantId: "ten_a" }),
    ).rejects.toMatchObject({
      code: "secret_lease_invalid",
    });
    expect(vault.received).toHaveLength(0);
    await provider.revokeLease({ leaseId: "database/creds/ten_a/abc" }, { tenantId: "ten_a" });
    expect(vault.received[0]).toMatchObject({
      method: "PUT",
      url: "/v1/sys/leases/revoke",
      body: { lease_id: "database/creds/ten_a/abc" },
    });
  });

  it("revokes the lease of a dynamic secret that lacks the requested field", async () => {
    const vault = await fakeVault((request) =>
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
    const vault = await fakeVault((request) =>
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
    const unreachable = createVaultSecretProvider(
      configFor("http://127.0.0.1:1", { mounts: { secret: { kind: "kv" } } }),
    );
    await expect(
      unreachable.resolve({ scheme: "vault", mount: "secret", path: "x", field: "a" }, { tenantId: "ten_a" }),
    ).rejects.toMatchObject({ code: "secret_provider_unavailable" });
  });
});
