import { execFileSync } from "node:child_process";
import { constants, createHash, verify, X509Certificate } from "node:crypto";
import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createSecretResolver } from "@fundusstack/secrets";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createSecretCache } from "./createSecretCache.ts";
import {
  type AzureKeyVaultConfig,
  azureKeyVaultConfigSchema,
  createAzureKeyVaultSecretProvider,
} from "./index.ts";
import type { FakeAzureAnswer } from "./interfaces/FakeAzureAnswer.ts";
import type { FakeAzureRequest } from "./interfaces/FakeAzureRequest.ts";

/** The fake Azure endpoints of the current test, closed after it. */
const servers: Server[] = [];

afterEach(async () => {
  for (const server of servers.splice(0)) {
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
  }
});

/** A Key Vault secret version id: 32 hex characters. */
const VERSION_1 = "0123456789abcdef0123456789abcdef";
const VERSION_2 = "fedcba9876543210fedcba9876543210";

/** An Entra tenant id. */
const ENTRA_TENANT = "00000000-0000-0000-0000-000000000001";

/** A client id. */
const CLIENT_ID = "00000000-0000-0000-0000-0000000000c1";

/**
 * Starts a fake Entra ID and Key Vault on 127.0.0.1 (there is no official
 * Key Vault emulator) and returns its address and the requests it got.
 */
async function fakeAzure(
  answer: (request: FakeAzureRequest) => FakeAzureAnswer,
): Promise<{ address: string; received: FakeAzureRequest[] }> {
  const received: FakeAzureRequest[] = [];
  const server = createServer((request: IncomingMessage, response: ServerResponse) => {
    let text = "";
    request.on("data", (chunk: Buffer) => (text += chunk.toString()));
    request.on("end", () => {
      const entry = {
        method: request.method ?? "",
        url: request.url ?? "",
        headers: request.headers,
        form: Object.fromEntries(new URLSearchParams(text)),
      };
      received.push(entry);
      const { status, body, headers, stall, delay } = answer(entry);
      if (delay !== undefined) {
        setTimeout(() => {
          response.writeHead(status, { "Content-Type": "application/json", ...headers });
          response.end(body === undefined ? "" : JSON.stringify(body));
        }, delay);
        return;
      }
      response.writeHead(status, { "Content-Type": "application/json", ...headers });
      if (stall === true) {
        response.write("{");
        return;
      }
      response.end(body === undefined ? "" : JSON.stringify(body));
    });
  });
  servers.push(server);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  return { address: `http://127.0.0.1:${(server.address() as AddressInfo).port}`, received };
}

/** A token endpoint answer. */
function tokenAnswer(token = "eyJ.token", expiresIn: number | string = 3600): FakeAzureAnswer {
  return { status: 200, body: { token_type: "Bearer", access_token: token, expires_in: expiresIn } };
}

/** A Key Vault secret answer. */
function secretAnswer(
  name: string,
  value: string,
  version = VERSION_1,
  attributes: Record<string, unknown> = {},
): FakeAzureAnswer {
  return {
    status: 200,
    body: {
      value,
      id: `https://example-kv.vault.azure.net/secrets/${name}/${version}`,
      attributes: { enabled: true, created: 1_700_000_000, ...attributes },
    },
  };
}

/** Answers token requests with a token and every other request with `vault`. */
function entraAnd(vault: (request: FakeAzureRequest) => FakeAzureAnswer) {
  return (request: FakeAzureRequest): FakeAzureAnswer =>
    request.url.includes("/oauth2/") ? tokenAnswer() : vault(request);
}

/** A parsed configuration for the fake Azure with client secret auth. */
function configFor(address: string, overrides: Record<string, unknown> = {}): AzureKeyVaultConfig {
  return azureKeyVaultConfigSchema.parse({
    authorityHost: address,
    auth: {
      method: "clientSecret",
      entraTenantId: ENTRA_TENANT,
      clientId: CLIENT_ID,
      clientSecret: "cs-value",
    },
    vaults: { "example-kv": { url: address, tenants: "*", secretPrefix: "fundus-{tenantId}--" } },
    ...overrides,
  });
}

/** A self-signed RSA certificate and its key as one PEM, made with openssl. */
async function selfSignedPem(bits = 2048): Promise<string> {
  const directory = await mkdtemp(join(tmpdir(), "azkv-cert-"));
  const key = join(directory, "key.pem");
  const certificate = join(directory, "cert.pem");
  execFileSync(
    "openssl",
    [
      "req",
      "-x509",
      "-newkey",
      `rsa:${bits}`,
      "-nodes",
      "-keyout",
      key,
      "-out",
      certificate,
      "-days",
      "1",
      "-subj",
      "/CN=fundus-test",
    ],
    { stdio: "ignore" },
  );
  return `${await readFile(certificate, "utf8")}${await readFile(key, "utf8")}`;
}

describe("azureKeyVaultConfigSchema", () => {
  it("fills in defaults from the cloud", () => {
    const config = azureKeyVaultConfigSchema.parse({
      auth: { method: "workloadIdentity", entraTenantId: ENTRA_TENANT, clientId: CLIENT_ID },
      vaults: { "Example-KV": { tenants: ["ten_a"] } },
    });
    expect(config).toEqual({
      cloud: "public",
      authorityHost: "https://login.microsoftonline.com",
      auth: {
        method: "workloadIdentity",
        entraTenantId: ENTRA_TENANT,
        clientId: CLIENT_ID,
        tokenFile: "/var/run/secrets/azure/tokens/azure-identity-token",
      },
      vaults: { "example-kv": { url: "https://example-kv.vault.azure.net", tenants: ["ten_a"] } },
      cacheTtl: 30_000,
      timeout: 10_000,
    });
    expect(
      azureKeyVaultConfigSchema.parse({
        cloud: "usgov",
        auth: { method: "managedIdentity" },
        vaults: { kv1: { tenants: "*" } },
        cacheTtl: "0s",
      }),
    ).toMatchObject({
      authorityHost: "https://login.microsoftonline.us",
      auth: { endpoint: "http://169.254.169.254/metadata/identity/oauth2/token" },
      vaults: { kv1: { url: "https://kv1.vault.usgovcloudapi.net" } },
      cacheTtl: 0,
    });
  });

  it("refuses plain HTTP to other hosts, unknown vault names, ambiguous prefixes and duplicates", () => {
    const base = {
      auth: {
        method: "clientSecret",
        entraTenantId: ENTRA_TENANT,
        clientId: CLIENT_ID,
        clientSecret: "cs-leaked",
      },
      vaults: { kv1: { tenants: "*" } },
    };
    for (const config of [
      { ...base, authorityHost: "http://login.example.com" },
      { ...base, authorityHost: "http://169.254.169.254" },
      { ...base, vaults: { kv1: { tenants: "*", url: "http://kv1.example.com" } } },
      { ...base, vaults: { kv1: { tenants: "*", url: "https://user:pass@kv1.example.com" } } },
      { ...base, vaults: { "a--b": { tenants: "*" } } },
      { ...base, vaults: { "../x": { tenants: "*" } } },
      { ...base, vaults: {} },
      { ...base, vaults: { kv1: { tenants: [] } } },
      { ...base, vaults: { kv1: { tenants: "*" }, KV1: { tenants: "*" } } },
      { ...base, vaults: { kv1: { tenants: "*", secretPrefix: "fundus" } } },
      { ...base, vaults: { kv1: { tenants: "*", secretPrefix: "fundus-{tenantId}-" } } },
      { ...base, vaults: { kv1: { tenants: "*", secretPrefix: "{tenantId}" } } },
      { ...base, vaults: { kv1: { tenants: "*", secretPrefix: "a_b-" } } },
      { ...base, auth: { ...base.auth, entraTenantId: "../x" } },
      { ...base, auth: { method: "managedIdentity", endpoint: "http://identity.example.com/token" } },
      { ...base, auth: { method: "managedIdentity", endpoint: "http://10.0.0.1/token" } },
      { ...base, auth: { method: "managedIdentity", endpoint: "http://8.8.8.8/token", identityHeader: "h" } },
      { ...base, authorityHost: "https://login.example.com/?" },
      { ...base, vaults: { kv1: { tenants: "*", url: "https://kv1.example.com/#" } } },
      { ...base, timeout: "0s" },
      { ...base, timeout: "50d" },
    ]) {
      const result = azureKeyVaultConfigSchema.safeParse(config);
      expect(result.success).toBe(false);
      expect(JSON.stringify(result.error)).not.toContain("cs-leaked");
    }
    expect(
      azureKeyVaultConfigSchema.safeParse({
        ...base,
        auth: {
          method: "managedIdentity",
          endpoint: "http://localhost:42356/msi/token",
          identityHeader: "h",
        },
      }).success,
    ).toBe(true);
    expect(
      azureKeyVaultConfigSchema.safeParse({
        ...base,
        auth: {
          method: "managedIdentity",
          endpoint: "http://169.254.129.2:8081/msi/token",
          identityHeader: "h",
        },
      }).success,
    ).toBe(true);
    expect(
      azureKeyVaultConfigSchema.safeParse({
        ...base,
        auth: {
          method: "managedIdentity",
          endpoint: "http://172.16.1.5:8081/msi/token",
          identityHeader: "h",
        },
      }).success,
    ).toBe(true);
  });
});

describe("createAzureKeyVaultSecretProvider against a fake Entra ID and Key Vault", () => {
  it("logs in with a client secret and reads the current version", async () => {
    const azure = await fakeAzure(
      entraAnd(() => secretAnswer("fundus-ten-a--github", "gh-value", VERSION_1, { exp: 4_000_000_000 })),
    );
    const resolver = createSecretResolver([createAzureKeyVaultSecretProvider(configFor(azure.address))]);
    await expect(
      resolver.resolve("azkv://example-kv/fundus-ten-a--github", { tenantId: "ten_a" }),
    ).resolves.toEqual({
      value: "gh-value",
      version: VERSION_1,
      expiresAt: new Date(4_000_000_000_000),
    });
    const [login, read] = azure.received;
    expect(login).toMatchObject({
      method: "POST",
      url: `/${ENTRA_TENANT}/oauth2/v2.0/token`,
      form: {
        grant_type: "client_credentials",
        client_id: CLIENT_ID,
        client_secret: "cs-value",
        scope: "https://vault.azure.net/.default",
      },
    });
    expect(read).toMatchObject({ method: "GET", url: "/secrets/fundus-ten-a--github/?api-version=7.5" });
    expect(read?.headers.authorization).toBe("Bearer eyJ.token");
  });

  it("reads a pinned version and refuses an answer for another version or secret", async () => {
    const azure = await fakeAzure(
      entraAnd((request) =>
        request.url.includes("other")
          ? secretAnswer("fundus-ten-a--x", "wrong", VERSION_1)
          : secretAnswer(
              "fundus-ten-a--x",
              "pinned",
              request.url.includes(VERSION_2) ? VERSION_2 : VERSION_1,
            ),
      ),
    );
    const provider = createAzureKeyVaultSecretProvider(configFor(azure.address));
    await expect(
      provider.resolve(
        { scheme: "azkv", vault: "example-kv", secret: "fundus-ten-a--x", version: VERSION_2 },
        { tenantId: "ten_a" },
      ),
    ).resolves.toEqual({ value: "pinned", version: VERSION_2 });
    expect(azure.received.at(-1)?.url).toBe(`/secrets/fundus-ten-a--x/${VERSION_2}?api-version=7.5`);
    await expect(
      provider.resolve(
        {
          scheme: "azkv",
          vault: "example-kv",
          secret: "fundus-ten-a--x",
          version: VERSION_2.replace("f", "0"),
        },
        { tenantId: "ten_a" },
      ),
    ).rejects.toMatchObject({ code: "secret_provider_rejected", status: 502 });
    await expect(
      provider.resolve(
        { scheme: "azkv", vault: "example-kv", secret: "fundus-ten-a--other" },
        { tenantId: "ten_a" },
      ),
    ).rejects.toMatchObject({ code: "secret_provider_rejected" });
  });

  it("refuses a secret id of another vault with the same name and version", async () => {
    const azure = await fakeAzure(
      entraAnd(() => ({
        status: 200,
        body: {
          value: "foreign",
          id: `https://other-kv.vault.azure.net/secrets/fundus-ten-a--x/${VERSION_1}`,
          attributes: { enabled: true },
        },
      })),
    );
    await expect(
      createAzureKeyVaultSecretProvider(configFor(azure.address)).resolve(
        { scheme: "azkv", vault: "example-kv", secret: "fundus-ten-a--x" },
        { tenantId: "ten_a" },
      ),
    ).rejects.toMatchObject({ code: "secret_provider_rejected" });
  });

  it("signs a client assertion with the certificate", async () => {
    const pem = await selfSignedPem();
    const certificate = new X509Certificate(pem);
    const azure = await fakeAzure(entraAnd(() => secretAnswer("fundus-ten-a--x", "v")));
    const config = configFor(azure.address, {
      auth: {
        method: "clientCertificate",
        entraTenantId: ENTRA_TENANT,
        clientId: CLIENT_ID,
        certificate: pem,
      },
    });
    await createAzureKeyVaultSecretProvider(config).resolve(
      { scheme: "azkv", vault: "example-kv", secret: "fundus-ten-a--x" },
      { tenantId: "ten_a" },
    );
    const form = azure.received[0]?.form ?? {};
    expect(form).toMatchObject({
      client_id: CLIENT_ID,
      client_assertion_type: "urn:ietf:params:oauth:client-assertion-type:jwt-bearer",
    });
    expect(form.client_secret).toBeUndefined();
    const [header = "", claims = "", signature = ""] = (form.client_assertion ?? "").split(".");
    expect(
      verify(
        "sha256",
        Buffer.from(`${header}.${claims}`),
        {
          key: certificate.publicKey,
          padding: constants.RSA_PKCS1_PSS_PADDING,
          saltLength: constants.RSA_PSS_SALTLEN_DIGEST,
        },
        Buffer.from(signature, "base64url"),
      ),
    ).toBe(true);
    expect(JSON.parse(Buffer.from(header, "base64url").toString())).toEqual({
      alg: "PS256",
      typ: "JWT",
      "x5t#S256": createHash("sha256").update(certificate.raw).digest("base64url"),
    });
    expect(JSON.parse(Buffer.from(claims, "base64url").toString())).toMatchObject({
      aud: `${azure.address}/${ENTRA_TENANT}/oauth2/v2.0/token`,
      iss: CLIENT_ID,
      sub: CLIENT_ID,
    });
  });

  it("refuses a certificate without a matching key, without repeating the PEM", async () => {
    const pem = await selfSignedPem();
    const other = await selfSignedPem();
    const certificateOnly = pem.slice(0, pem.indexOf("-----BEGIN PRIVATE KEY-----"));
    const otherKey = other.slice(other.indexOf("-----BEGIN PRIVATE KEY-----"));
    for (const certificate of [
      certificateOnly,
      `${certificateOnly}${otherKey}`,
      "not a pem",
      await selfSignedPem(1024),
    ]) {
      const failure = (() => {
        try {
          createAzureKeyVaultSecretProvider(
            configFor("http://127.0.0.1:1", {
              auth: {
                method: "clientCertificate",
                entraTenantId: ENTRA_TENANT,
                clientId: CLIENT_ID,
                certificate,
              },
            }),
          );
          return undefined;
        } catch (error) {
          return error;
        }
      })();
      expect(failure).toMatchObject({ code: "invalid_config" });
      expect(JSON.stringify(failure) + String(failure)).not.toContain("BEGIN");
    }
  });

  it("logs in with workload identity, reading the federated token file at every login", async () => {
    const directory = await mkdtemp(join(tmpdir(), "azkv-wi-"));
    const tokenFile = join(directory, "token");
    await writeFile(tokenFile, "federated-1\n");
    let logins = 0;
    const azure = await fakeAzure((request) => {
      if (request.url.includes("/oauth2/")) {
        logins += 1;
        return tokenAnswer(`token-${logins}`);
      }
      return request.headers.authorization === "Bearer token-1"
        ? { status: 401, body: { error: { code: "Unauthorized", message: "token-1 expired" } } }
        : secretAnswer("fundus-ten-a--x", "v");
    });
    const provider = createAzureKeyVaultSecretProvider(
      configFor(azure.address, {
        auth: { method: "workloadIdentity", entraTenantId: ENTRA_TENANT, clientId: CLIENT_ID, tokenFile },
      }),
    );
    const initial = provider.resolve(
      { scheme: "azkv", vault: "example-kv", secret: "fundus-ten-a--x" },
      { tenantId: "ten_a" },
    );
    await expect(initial).resolves.toMatchObject({ value: "v" });
    expect(logins).toBe(2);
    expect(azure.received[0]?.form).toMatchObject({
      client_assertion: "federated-1",
      client_assertion_type: "urn:ietf:params:oauth:client-assertion-type:jwt-bearer",
    });
    expect(azure.received.map((request) => request.url.split("?")[0])).toEqual([
      `/${ENTRA_TENANT}/oauth2/v2.0/token`,
      "/secrets/fundus-ten-a--x/",
      `/${ENTRA_TENANT}/oauth2/v2.0/token`,
      "/secrets/fundus-ten-a--x/",
    ]);
  });

  it("gives up after a second 401 and reports a refused login without Entra's description", async () => {
    const refusing = await fakeAzure((request) =>
      request.url.includes("/oauth2/")
        ? tokenAnswer()
        : { status: 401, body: { error: { message: "nope" } } },
    );
    const provider = createAzureKeyVaultSecretProvider(configFor(refusing.address));
    await expect(
      provider.resolve(
        { scheme: "azkv", vault: "example-kv", secret: "fundus-ten-a--x" },
        { tenantId: "ten_a" },
      ),
    ).rejects.toMatchObject({ code: "secret_provider_auth_failed", status: 502 });
    expect(refusing.received).toHaveLength(4);

    const entra = await fakeAzure(() => ({
      status: 401,
      body: {
        error: "invalid_client",
        error_description: "AADSTS7000215: Invalid client secret provided: cs-value",
        error_codes: [7000215],
      },
    }));
    const failure = await createAzureKeyVaultSecretProvider(configFor(entra.address))
      .resolve({ scheme: "azkv", vault: "example-kv", secret: "fundus-ten-a--x" }, { tenantId: "ten_a" })
      .catch((error: unknown) => error);
    expect(failure).toMatchObject({
      code: "secret_provider_auth_failed",
      details: {
        method: "clientSecret",
        entraStatus: 401,
        entraError: "invalid_client",
        entraErrorCodes: [7000215],
      },
    });
    expect(JSON.stringify(failure) + String(failure)).not.toContain("cs-value");

    const echoing = await fakeAzure(() => ({ status: 400, body: { error: "cs_value_echoed" } }));
    const echoed = await createAzureKeyVaultSecretProvider(configFor(echoing.address))
      .resolve({ scheme: "azkv", vault: "example-kv", secret: "fundus-ten-a--x" }, { tenantId: "ten_a" })
      .catch((error: unknown) => error);
    expect(echoed).toMatchObject({ code: "secret_provider_auth_failed" });
    expect(JSON.stringify(echoed) + String(echoed)).not.toContain("cs_value_echoed");
  });

  it("refuses a token that expired while it was being fetched", async () => {
    const azure = await fakeAzure((request) => {
      if (!request.url.startsWith("/token")) return secretAnswer("fundus-ten-a--x", "v");
      const expiresOn = Math.floor(Date.now() / 1000) + 1;
      return { status: 200, body: { access_token: "late", expires_on: String(expiresOn) }, delay: 1100 };
    });
    await expect(
      createAzureKeyVaultSecretProvider(
        configFor(azure.address, { auth: { method: "managedIdentity", endpoint: `${azure.address}/token` } }),
      ).resolve({ scheme: "azkv", vault: "example-kv", secret: "fundus-ten-a--x" }, { tenantId: "ten_a" }),
    ).rejects.toMatchObject({ code: "secret_provider_auth_failed" });
    expect(azure.received).toHaveLength(1);
  });

  it("lets one caller give up while others wait for the shared login", async () => {
    const azure = await fakeAzure((request) =>
      request.url.includes("/oauth2/")
        ? { ...tokenAnswer(), delay: 300 }
        : secretAnswer("fundus-ten-a--x", "v"),
    );
    const provider = createAzureKeyVaultSecretProvider(configFor(azure.address));
    const reference = { scheme: "azkv", vault: "example-kv", secret: "fundus-ten-a--x" } as const;
    const controller = new AbortController();
    const abandoned = provider.resolve(reference, { tenantId: "ten_a", signal: controller.signal });
    const waiting = provider.resolve(reference, { tenantId: "ten_a" });
    controller.abort(new Error("caller gave up"));
    await expect(abandoned).rejects.toThrow("caller gave up");
    await expect(waiting).resolves.toMatchObject({ value: "v" });
    await expect(
      provider.resolve(reference, { tenantId: "ten_a", signal: controller.signal }),
    ).rejects.toThrow("caller gave up");
    expect(azure.received.filter((request) => request.url.includes("/oauth2/"))).toHaveLength(1);
  });

  it("counts a managed identity token's life from its absolute expiry", async () => {
    let logins = 0;
    const azure = await fakeAzure((request) => {
      if (request.url.startsWith("/token")) {
        logins += 1;
        const expiresOn = Math.floor(Date.now() / 1000) + 1;
        return {
          status: 200,
          body: { access_token: `mi-${logins}`, expires_in: "86399", expires_on: String(expiresOn) },
        };
      }
      return secretAnswer("fundus-ten-a--x", "v");
    });
    const provider = createAzureKeyVaultSecretProvider(
      configFor(azure.address, {
        auth: { method: "managedIdentity", endpoint: `${azure.address}/token` },
        cacheTtl: "0s",
      }),
    );
    const reference = { scheme: "azkv", vault: "example-kv", secret: "fundus-ten-a--x" } as const;
    await provider.resolve(reference, { tenantId: "ten_a" });
    await new Promise((resolve) => setTimeout(resolve, 1100));
    await provider.resolve(reference, { tenantId: "ten_a" });
    expect(logins).toBe(2);
    expect(azure.received.at(-1)?.headers.authorization).toBe("Bearer mi-2");
  });

  it("gets a token from the instance metadata service or an App Service identity endpoint", async () => {
    const imds = await fakeAzure((request) =>
      request.url.startsWith("/token")
        ? { status: 200, body: { access_token: "mi-token", expires_in: "86399", expires_on: "4000000000" } }
        : secretAnswer("fundus-ten-a--x", "v"),
    );
    const reference = { scheme: "azkv", vault: "example-kv", secret: "fundus-ten-a--x" } as const;
    await createAzureKeyVaultSecretProvider(
      configFor(imds.address, {
        auth: { method: "managedIdentity", clientId: CLIENT_ID, endpoint: `${imds.address}/token` },
      }),
    ).resolve(reference, { tenantId: "ten_a" });
    const [login, read] = imds.received;
    expect(login?.method).toBe("GET");
    expect(Object.fromEntries(new URL(login?.url ?? "", imds.address).searchParams)).toEqual({
      "api-version": "2018-02-01",
      resource: "https://vault.azure.net",
      client_id: CLIENT_ID,
    });
    expect(login?.headers.metadata).toBe("true");
    expect(read?.headers.authorization).toBe("Bearer mi-token");

    const appService = await fakeAzure((request) =>
      request.url.startsWith("/msi")
        ? {
            status: 200,
            body: { access_token: "as-token", expires_on: String(Math.floor(Date.now() / 1000) + 3600) },
          }
        : secretAnswer("fundus-ten-a--x", "v"),
    );
    await createAzureKeyVaultSecretProvider(
      configFor(appService.address, {
        auth: {
          method: "managedIdentity",
          endpoint: `${appService.address}/msi/token`,
          identityHeader: "id-header",
        },
      }),
    ).resolve(reference, { tenantId: "ten_a" });
    const appLogin = appService.received[0];
    expect(new URL(appLogin?.url ?? "", appService.address).searchParams.get("api-version")).toBe(
      "2019-08-01",
    );
    expect(appLogin?.headers["x-identity-header"]).toBe("id-header");
    expect(appLogin?.headers.metadata).toBeUndefined();
    expect(appService.received[1]?.headers.authorization).toBe("Bearer as-token");
  });

  it("caches secrets per tenant until the TTL is over, never past the secret's expiry", async () => {
    let reads = 0;
    const expiry = Math.floor(Date.now() / 1000) + 2;
    const azure = await fakeAzure(
      entraAnd((request) => {
        if (!request.url.startsWith("/secrets/")) return { status: 404 };
        reads += 1;
        const expiring = request.url.includes("expiring");
        return secretAnswer(
          expiring ? "expiring" : "shared",
          `v${reads}`,
          VERSION_1,
          expiring ? { exp: expiry } : {},
        );
      }),
    );
    const provider = createAzureKeyVaultSecretProvider(
      configFor(azure.address, {
        vaults: { "example-kv": { url: azure.address, tenants: "*" } },
        cacheTtl: "10s",
      }),
    );
    const shared = { scheme: "azkv", vault: "example-kv", secret: "shared" } as const;
    await expect(provider.resolve(shared, { tenantId: "ten_a" })).resolves.toMatchObject({ value: "v1" });
    await expect(provider.resolve(shared, { tenantId: "ten_b" })).resolves.toMatchObject({ value: "v2" });
    await expect(
      provider.resolve({ ...shared, vault: "EXAMPLE-KV", secret: "SHARED" }, { tenantId: "ten_a" }),
    ).resolves.toMatchObject({ value: "v1" });
    const expiring = { scheme: "azkv", vault: "example-kv", secret: "expiring" } as const;
    await expect(provider.resolve(expiring, { tenantId: "ten_a" })).resolves.toMatchObject({ value: "v3" });
    await new Promise((resolve) => setTimeout(resolve, 2100));
    await expect(provider.resolve(shared, { tenantId: "ten_a" })).resolves.toMatchObject({ value: "v1" });
    await expect(provider.resolve(expiring, { tenantId: "ten_a" })).rejects.toMatchObject({
      code: "secret_inactive",
    });
    expect(reads).toBe(4);

    const shortLived = createAzureKeyVaultSecretProvider(
      configFor(azure.address, {
        vaults: { "example-kv": { url: azure.address, tenants: "*" } },
        cacheTtl: "100ms",
      }),
    );
    await expect(shortLived.resolve(shared, { tenantId: "ten_a" })).resolves.toMatchObject({ value: "v5" });
    await expect(shortLived.resolve(shared, { tenantId: "ten_a" })).resolves.toMatchObject({ value: "v5" });
    await new Promise((resolve) => setTimeout(resolve, 150));
    await expect(shortLived.resolve(shared, { tenantId: "ten_a" })).resolves.toMatchObject({ value: "v6" });
  });

  it("checks vaults, tenants and secret prefixes before calling Entra ID or Key Vault", async () => {
    const azure = await fakeAzure(entraAnd(() => secretAnswer("fundus-ten-a--x", "v")));
    const provider = createAzureKeyVaultSecretProvider(
      configFor(azure.address, {
        vaults: {
          "example-kv": {
            url: azure.address,
            tenants: ["ten", "ten_a", "Ten-B"],
            secretPrefix: "fundus-{tenantId}--",
          },
          "fixed-kv": { url: azure.address, tenants: "*", secretPrefix: "shared-" },
        },
      }),
    );
    for (const [vault, secret, tenantId] of [
      ["example-kv", "fundus-ten-a--x", "ten_c"],
      ["example-kv", "fundus-ten-a--x", "ten"],
      ["example-kv", "fundus-ten--x", "ten_a"],
      ["example-kv", "fundus-ten-b--x", "Ten-B"],
      ["example-kv", "other", "ten_a"],
      ["fixed-kv", "other", "ten_a"],
      ["other-kv", "fundus-ten-a--x", "ten_a"],
      ["constructor", "fundus-ten-a--x", "ten_a"],
    ] as const) {
      await expect(provider.resolve({ scheme: "azkv", vault, secret }, { tenantId })).rejects.toMatchObject({
        code: "secret_forbidden",
        status: 403,
      });
    }
    await expect(
      provider.resolve({ scheme: "azkv", vault: "example-kv", secret: "a/../b" }, { tenantId: "ten_a" }),
    ).rejects.toMatchObject({ code: "invalid_secret_reference", status: 400 });
    expect(azure.received).toHaveLength(0);
    await expect(
      provider.resolve(
        { scheme: "azkv", vault: "example-kv", secret: "FUNDUS-TEN-A--x" },
        { tenantId: "ten_a" },
      ),
    ).resolves.toMatchObject({ value: "v" });
  });

  it("refuses disabled, expired, not yet valid and certificate-backed secrets", async () => {
    const now = Math.floor(Date.now() / 1000);
    const answers: Record<string, FakeAzureAnswer> = {
      disabled: secretAnswer("disabled", "v", VERSION_1, { enabled: false }),
      expired: secretAnswer("expired", "v", VERSION_1, { exp: now - 10 }),
      future: secretAnswer("future", "v", VERSION_1, { nbf: now + 3600 }),
      refused: {
        status: 403,
        body: { error: { code: "Forbidden", message: "denied", innererror: { code: "SecretDisabled" } } },
      },
      cert: {
        status: 200,
        body: {
          ...(secretAnswer("cert", "-----BEGIN PRIVATE KEY-----").body as object),
          managed: true,
          kid: "https://example-kv.vault.azure.net/keys/cert/0123",
        },
      },
    };
    const azure = await fakeAzure(
      entraAnd((request) => answers[/\/secrets\/([^/]+)\//.exec(request.url)?.[1] ?? ""] ?? { status: 404 }),
    );
    const provider = createAzureKeyVaultSecretProvider(
      configFor(azure.address, { vaults: { "example-kv": { url: azure.address, tenants: "*" } } }),
    );
    for (const [secret, code] of [
      ["disabled", "secret_inactive"],
      ["expired", "secret_inactive"],
      ["future", "secret_inactive"],
      ["refused", "secret_inactive"],
      ["cert", "secret_forbidden"],
      ["missing", "secret_not_found"],
    ] as const) {
      const failure = await provider
        .resolve({ scheme: "azkv", vault: "example-kv", secret }, { tenantId: "ten_a" })
        .catch((error: unknown) => error);
      expect(failure).toMatchObject({ code });
      expect(JSON.stringify(failure) + String(failure)).not.toContain("PRIVATE KEY");
    }
  });

  it("maps Key Vault failures to FundusErrors without Key Vault's error text", async () => {
    const azure = await fakeAzure(
      entraAnd((request) => {
        if (request.url.includes("redirect"))
          return { status: 307, headers: { Location: "http://127.0.0.2/" } };
        if (request.url.includes("denied"))
          return { status: 403, body: { error: { message: "denied s.leaked" } } };
        if (request.url.includes("bad")) return { status: 400, body: { error: { message: "bad s.leaked" } } };
        return { status: 503, body: { error: { message: "throttled s.leaked" } } };
      }),
    );
    const provider = createAzureKeyVaultSecretProvider(
      configFor(azure.address, { vaults: { "example-kv": { url: azure.address, tenants: "*" } } }),
    );
    for (const [secret, code, status] of [
      ["down", "secret_provider_unavailable", 503],
      ["denied", "secret_forbidden", 403],
      ["bad", "secret_provider_rejected", 502],
      ["redirect", "secret_provider_unavailable", 503],
    ] as const) {
      const failure = await provider
        .resolve({ scheme: "azkv", vault: "example-kv", secret }, { tenantId: "ten_a" })
        .catch((error: unknown) => error);
      expect(failure).toMatchObject({ code, status });
      expect(JSON.stringify(failure) + String(failure)).not.toContain("s.leaked");
    }
    const stalling = await fakeAzure(entraAnd(() => ({ status: 200, stall: true })));
    const slow = createAzureKeyVaultSecretProvider(
      configFor(stalling.address, {
        vaults: { "example-kv": { url: stalling.address, tenants: "*" } },
        timeout: "200ms",
      }),
    );
    await expect(
      slow.resolve({ scheme: "azkv", vault: "example-kv", secret: "x" }, { tenantId: "ten_a" }),
    ).rejects.toMatchObject({ code: "secret_provider_unavailable", details: { timedOut: true } });
    const unreachable = createAzureKeyVaultSecretProvider(configFor("http://127.0.0.1:1"));
    await expect(
      unreachable.resolve(
        { scheme: "azkv", vault: "example-kv", secret: "fundus-ten-a--x" },
        { tenantId: "ten_a" },
      ),
    ).rejects.toMatchObject({ code: "secret_provider_unavailable" });
  });

  it("refuses a credential a header cannot carry and drops the transport error", async () => {
    const azure = await fakeAzure(() => tokenAnswer());
    const failure = await createAzureKeyVaultSecretProvider(
      configFor(azure.address, {
        auth: {
          method: "managedIdentity",
          endpoint: `${azure.address}/token`,
          identityHeader: "s.leaked\nX-Injected: 1",
        },
      }),
    )
      .resolve({ scheme: "azkv", vault: "example-kv", secret: "fundus-ten-a--x" }, { tenantId: "ten_a" })
      .catch((error: unknown) => error);
    expect(failure).toMatchObject({ code: "invalid_config" });
    expect(JSON.stringify(failure) + String(failure) + (failure as Error).stack).not.toContain("s.leaked");
    expect(azure.received).toHaveLength(0);

    vi.stubGlobal("fetch", () => Promise.reject(new TypeError("bad header Authorization: Bearer s.marker")));
    try {
      const transport = await createAzureKeyVaultSecretProvider(configFor("http://127.0.0.1:1"))
        .resolve({ scheme: "azkv", vault: "example-kv", secret: "fundus-ten-a--x" }, { tenantId: "ten_a" })
        .catch((error: unknown) => error);
      expect(transport).toMatchObject({ code: "secret_provider_unavailable" });
      expect((transport as Error).cause).toBeUndefined();
      expect(JSON.stringify(transport) + String(transport) + (transport as Error).stack).not.toContain(
        "s.marker",
      );
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe("createSecretCache", () => {
  it("drops an entry by timer when it ends, even if nobody reads it", () => {
    vi.useFakeTimers({ now: 1_000_000 });
    try {
      const cache = createSecretCache(1000);
      cache.set("key", { value: "v", version: VERSION_1, expiresAt: 1_000_500 });
      vi.advanceTimersByTime(501);
      vi.setSystemTime(1_000_000);
      expect(cache.get("key")).toBeUndefined();
    } finally {
      vi.useRealTimers();
    }
  });
});
