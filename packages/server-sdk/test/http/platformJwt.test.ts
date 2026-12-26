import { createLogger, type ILogEntry } from "@fundusstack/platform-sdk/core";
import { type CryptoKey, exportJWK, generateKeyPair, type JWK, SignJWT } from "jose";
import { defineHandler, H3 } from "h3";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  createErrorHandler,
  createErrorMiddleware,
  createMemoryIdempotencyStore,
  createPlatformJwtVerifier,
  authenticateProductRequest,
  createRequestFieldsMiddleware,
  createValkeyIdempotencyStore,
  describeOperation,
  type IHttpApplication,
  type IIdempotencyValkey,
  type IPlatformJwtVerifier,
  type ICreatePlatformJwtVerifierArgs,
  readPlatformCaller,
} from "@fundusstack/server-sdk/http";
import { orThrow } from "./support/orThrow.ts";

/** The internal URL of the platform in these tests. */
const PLATFORM_URL = "http://service-platform:3000";

/** The JWKS URL the verifier must read, and only it. */
const JWKS_URL = `${PLATFORM_URL}/api/platform/v1/auth/oauth/jwks`;

/** The issuer of the tenant `ten_1`. */
const ACME_ISSUER = "https://acme.fundus.test/";

/** The issuer of the tenant `ten_2`, an address unrelated to the first. */
const GLOBEX_ISSUER = "https://intranet.globex.example/";

/** The issuer of the operator address, which belongs to no tenant. */
const OPERATOR_ISSUER = "https://operators.fundus.test/";

/** The tenants of the installation and their issuers; a tenant has any address, no tenancy mode. */
const ISSUERS: ICreatePlatformJwtVerifierArgs["issuers"] = {
  issuerOf: (tenantId) => ({ ten_1: ACME_ISSUER, ten_2: GLOBEX_ISSUER })[tenantId],
};

/** A signing key of the fake platform: its private key and its public JWK with `kid`. */
interface TestKey {
  readonly privateKey: CryptoKey;
  readonly jwk: JWK & { readonly kid: string };
}

/** Creates an RS256 key with the given `kid`. */
async function createKey(kid: string): Promise<TestKey> {
  const { privateKey, publicKey } = await generateKeyPair("RS256");
  return { privateKey, jwk: { ...(await exportJWK(publicKey)), kid, alg: "RS256", use: "sig" } };
}

/** What `signToken` changes about a valid platform JWT. */
interface TokenChanges {
  readonly claims?: Readonly<Record<string, unknown>>;
  readonly header?: Record<string, unknown>;
  readonly lifetimeSeconds?: number;
  readonly issuedAt?: number;
}

/** Signs a platform JWT the way the platform's `signServiceJwt` does, with changes. */
function signToken(key: TestKey, changes: TokenChanges = {}): Promise<string> {
  const issuedAt = changes.issuedAt ?? Math.floor(Date.now() / 1000);
  return new SignJWT({
    iss: ACME_ISSUER,
    aud: "gateway",
    sub: "usr_1",
    client_id: "platform",
    tenantId: "ten_1",
    jti: "jti_1",
    ...changes.claims,
  })
    .setProtectedHeader({ alg: "RS256", kid: key.jwk.kid, typ: "at+jwt", ...changes.header })
    .setIssuedAt(issuedAt)
    .setExpirationTime(issuedAt + (changes.lifetimeSeconds ?? 60))
    .sign(key.privateKey);
}

/** A fake platform JWKS endpoint: the published keys, a count of reads and a switch to fail. */
interface FakeJwks {
  keys: JWK[];
  reads: number;
  failing: boolean;
  readonly fetchJson: (url: URL) => Promise<unknown>;
}

/** Creates a fake JWKS endpoint that publishes the given keys. */
function createFakeJwks(keys: JWK[]): FakeJwks {
  const fake: FakeJwks = {
    keys,
    reads: 0,
    failing: false,
    fetchJson: async (url) => {
      if (url.href !== JWKS_URL) throw new Error(`Unexpected fetch of ${url.href}`);
      fake.reads += 1;
      if (fake.failing) throw new Error("connection refused");
      return { keys: fake.keys };
    },
  };
  return fake;
}

/** Creates the verifier of the `gateway` product on an installation with the tenants `ten_1` and `ten_2`. */
function createVerifier(
  jwks: FakeJwks,
  input: Partial<ICreatePlatformJwtVerifierArgs> = {},
): IPlatformJwtVerifier {
  return createPlatformJwtVerifier({
    platformUrl: PLATFORM_URL,
    issuers: ISSUERS,
    audience: "gateway",
    jwksMaxAgeMs: 60_000,
    jwksRefreshIntervalMs: 10_000,
    fetchJson: jwks.fetchJson,
    ...input,
  });
}

/** An h3 app wired like a product service, whose route answers with the caller of the request. */
async function createApp(verifier: IPlatformJwtVerifier, entries: ILogEntry[] = []): Promise<H3> {
  const application: IHttpApplication = {
    logger: createLogger({
      service: { name: "service-test", version: "0.0.0" },
      level: "debug",
      sink: (entry) => entries.push(entry),
    }),
    idempotencyStore: createMemoryIdempotencyStore(),
    server: { shouldValidateResponses: false, trustedProxies: [] },
  };
  const applicationOf = (): IHttpApplication => application;
  const app = new H3({ onError: createErrorHandler({ applicationOf }) });
  app.use(createRequestFieldsMiddleware({ applicationOf }));
  app.use(createErrorMiddleware({ applicationOf }));
  app.get(
    "/caller",
    defineHandler({
      middleware: [
        describeOperation({ operationId: "getCaller" }),
        async (event, next) => {
          orThrow(await authenticateProductRequest(event, { verifierOf: () => verifier }));
          return next();
        },
      ],
      handler: (event) => orThrow(readPlatformCaller(event)),
    }),
  );
  app.get(
    "/failing",
    defineHandler({
      middleware: [
        describeOperation({ operationId: "fail" }),
        async (event, next) => {
          orThrow(await authenticateProductRequest(event, { verifierOf: () => verifier }));
          return next();
        },
      ],
      handler: () => {
        throw new Error("secret of the handler");
      },
    }),
  );
  return app;
}

/** An in-memory stand-in for the Valkey commands the store uses. */
function createFakeValkey(): IIdempotencyValkey & { readonly entries: Map<string, string> } {
  const entries = new Map<string, string>();
  return {
    entries,
    set: (async (key: string, value: string, _expiry: "PXAT", _at: number, condition?: "NX") => {
      if (condition === "NX" && entries.has(key)) return null;
      entries.set(key, value);
      return "OK";
    }) as IIdempotencyValkey["set"],
    get: async (key) => entries.get(key) ?? null,
    del: async (key) => (entries.delete(key) ? 1 : 0),
  };
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-01T12:00:00Z") });
});

afterEach(() => {
  vi.useRealTimers();
});

describe("createPlatformJwtVerifier", () => {
  it("verifies a platform JWT and returns its claims", async () => {
    const key = await createKey("k1");
    const verify = createVerifier(createFakeJwks([key.jwk]));
    const token = await signToken(key, { claims: { act: { sub: "app_1" }, extra: "dropped" } });
    expect(await verify(token)).toEqual({
      status: "valid",
      claims: {
        iss: ACME_ISSUER,
        aud: "gateway",
        sub: "usr_1",
        client_id: "platform",
        tenantId: "ten_1",
        act: { sub: "app_1" },
        jti: "jti_1",
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + 60,
      },
    });
  });

  it("reads the JWKS once and caches it, not per call", async () => {
    const key = await createKey("k1");
    const jwks = createFakeJwks([key.jwk]);
    const verify = createVerifier(jwks);
    const token = await signToken(key);
    const results = await Promise.all([verify(token), verify(token), verify(token)]);
    expect(results.map((result) => result.status)).toEqual(["valid", "valid", "valid"]);
    await verify(token);
    expect(jwks.reads).toBe(1);
    vi.advanceTimersByTime(60_000);
    expect((await verify(await signToken(key))).status).toBe("valid");
    expect(jwks.reads).toBe(2);
  });

  it("accepts the issuer of each tenant, whatever its address", async () => {
    const key = await createKey("k1");
    const verify = createVerifier(createFakeJwks([key.jwk]));
    const acme = await signToken(key, { claims: { iss: ACME_ISSUER, tenantId: "ten_1" } });
    const globex = await signToken(key, { claims: { iss: GLOBEX_ISSUER, tenantId: "ten_2" } });
    expect((await verify(acme)).status).toBe("valid");
    expect((await verify(globex)).status).toBe("valid");
  });

  it("refuses an issuer that does not belong to the tenant of the token", async () => {
    const key = await createKey("k1");
    const verify = createVerifier(createFakeJwks([key.jwk]));
    const tokens = [
      // the issuer of another tenant of the installation
      { iss: GLOBEX_ISSUER, tenantId: "ten_1" },
      { iss: ACME_ISSUER, tenantId: "ten_2" },
      // addresses that only look like the issuer
      { iss: "https://attacker.test/", tenantId: "ten_1" },
      { iss: "https://acme.fundus.test.attacker.test/", tenantId: "ten_1" },
      { iss: "http://acme.fundus.test/", tenantId: "ten_1" },
      { iss: "https://acme.fundus.test:8443/", tenantId: "ten_1" },
      { iss: "https://acme.fundus.test", tenantId: "ten_1" },
      // a tenant the installation does not have
      { iss: ACME_ISSUER, tenantId: "ten_unknown" },
    ];
    const results = await Promise.all(tokens.map(async (claims) => verify(await signToken(key, { claims }))));
    expect(results).toEqual(
      tokens.map(() => ({ status: "invalid", reason: "the issuer is not the issuer of the tenant" })),
    );
  });

  it("accepts a token without tenantId only from the operator address, where one is configured", async () => {
    const key = await createKey("k1");
    const jwks = createFakeJwks([key.jwk]);
    const operator = await signToken(key, { claims: { iss: OPERATOR_ISSUER, tenantId: undefined } });
    const verify = createVerifier(jwks, { issuers: { ...ISSUERS, operatorIssuer: OPERATOR_ISSUER } });
    expect((await verify(operator)).status).toBe("valid");
    const refusals = await Promise.all([
      verify(await signToken(key, { claims: { iss: ACME_ISSUER, tenantId: undefined } })),
      verify(await signToken(key, { claims: { iss: OPERATOR_ISSUER, tenantId: "ten_1" } })),
      createVerifier(jwks)(operator),
    ]);
    expect(refusals.map((result) => result.status)).toEqual(["invalid", "invalid", "invalid"]);
  });

  it("tolerates an exp that passed by less than 5 seconds, not by more", async () => {
    const key = await createKey("k1");
    const verify = createVerifier(createFakeJwks([key.jwk]));
    const token = await signToken(key, { lifetimeSeconds: 30 });
    vi.advanceTimersByTime(34_000);
    expect((await verify(token)).status).toBe("valid");
    vi.advanceTimersByTime(2_000);
    expect((await verify(token)).status).toBe("invalid");
  });

  it("refuses a lifetime of 61 seconds", async () => {
    const key = await createKey("k1");
    const verify = createVerifier(createFakeJwks([key.jwk]));
    expect((await verify(await signToken(key, { lifetimeSeconds: 61 }))).status).toBe("invalid");
  });

  it("is unavailable while the issuer of the tenant cannot be found out", async () => {
    const key = await createKey("k1");
    const verify = createVerifier(createFakeJwks([key.jwk]), {
      issuers: { issuerOf: () => Promise.reject(new Error("platform unreachable")) },
    });
    expect(await verify(await signToken(key))).toEqual({
      status: "unavailable",
      cause: new Error("platform unreachable"),
    });
  });

  it("requires aud to be the product slug", async () => {
    const key = await createKey("k1");
    const verify = createVerifier(createFakeJwks([key.jwk]));
    expect(await verify(await signToken(key, { claims: { aud: "other" } }))).toMatchObject({
      status: "invalid",
    });
    expect(await verify(await signToken(key, { claims: { aud: ["gateway", "other"] } }))).toMatchObject({
      status: "invalid",
    });
    expect(await verify(await signToken(key, { claims: { aud: undefined } }))).toMatchObject({
      status: "invalid",
    });
  });

  it("refuses expired, long-lived and old tokens", async () => {
    const key = await createKey("k1");
    const verify = createVerifier(createFakeJwks([key.jwk]));
    const token = await signToken(key);
    vi.advanceTimersByTime(66_000);
    expect(await verify(token)).toMatchObject({ status: "invalid" });
    expect(await verify(await signToken(key, { lifetimeSeconds: 3600 }))).toEqual({
      status: "invalid",
      reason: "the token lives longer than 60 seconds",
    });
    const issuedAt = Math.floor(Date.now() / 1000) - 120;
    expect(await verify(await signToken(key, { issuedAt, lifetimeSeconds: 600 }))).toMatchObject({
      status: "invalid",
    });
  });

  it("refuses forged, unsigned and incomplete tokens", async () => {
    const key = await createKey("k1");
    const verify = createVerifier(createFakeJwks([key.jwk]));
    const forger = await createKey("k1");
    expect(await verify(await signToken(forger))).toMatchObject({ status: "invalid" });
    expect(await verify(await signToken(key, { header: { typ: "JWT" } }))).toMatchObject({
      status: "invalid",
    });
    expect(await verify(await signToken(key, { header: { typ: undefined } }))).toMatchObject({
      status: "invalid",
    });
    expect(await verify(await signToken(key, { claims: { client_id: undefined } }))).toEqual({
      status: "invalid",
      reason: "the claims are not those of a platform JWT",
    });
    const unsigned = `${btoa(JSON.stringify({ alg: "none", kid: "k1" }))}.${btoa(JSON.stringify({ sub: "usr_1" }))}.`;
    expect(await verify(unsigned)).toEqual({
      status: "invalid",
      reason: "the token is not signed with RS256",
    });
    expect(await verify("not-a-jwt")).toMatchObject({ status: "invalid" });
  });

  it("reads the JWKS again for an unknown kid, at most once per refresh interval", async () => {
    const first = await createKey("k1");
    const second = await createKey("k2");
    const jwks = createFakeJwks([first.jwk]);
    const verify = createVerifier(jwks);
    expect((await verify(await signToken(first))).status).toBe("valid");
    jwks.keys = [first.jwk, second.jwk];
    vi.advanceTimersByTime(10_000);
    expect((await verify(await signToken(second))).status).toBe("valid");
    expect(jwks.reads).toBe(2);
    const unknown = await signToken(await createKey("k3"));
    expect(await verify(unknown)).toEqual({ status: "invalid", reason: "the JWKS does not list the kid" });
    expect(await verify(unknown)).toEqual({ status: "invalid", reason: "the JWKS does not list the kid" });
    expect(jwks.reads).toBe(2);
    vi.advanceTimersByTime(10_000);
    await verify(unknown);
    expect(jwks.reads).toBe(3);
  });

  it("verifies with every published key while keys rotate, and drops a retired one", async () => {
    const old = await createKey("k1");
    const next = await createKey("k2");
    const jwks = createFakeJwks([old.jwk, next.jwk]);
    const verify = createVerifier(jwks);
    expect((await verify(await signToken(old))).status).toBe("valid");
    expect((await verify(await signToken(next))).status).toBe("valid");
    jwks.keys = [next.jwk];
    vi.advanceTimersByTime(60_000);
    expect(await verify(await signToken(old))).toMatchObject({ status: "invalid" });
    expect((await verify(await signToken(next))).status).toBe("valid");
  });

  it("is unavailable once the cached JWKS is too old and cannot be read", async () => {
    const key = await createKey("k1");
    const jwks = createFakeJwks([key.jwk]);
    const verify = createVerifier(jwks);
    expect((await verify(await signToken(key))).status).toBe("valid");
    jwks.failing = true;
    vi.advanceTimersByTime(60_000);
    expect(await verify(await signToken(key))).toEqual({
      status: "unavailable",
      cause: expect.objectContaining({ message: "connection refused" }),
    });
    await verify(await signToken(key));
    expect(jwks.reads).toBe(2);
    jwks.failing = false;
    vi.advanceTimersByTime(1_000);
    expect((await verify(await signToken(key))).status).toBe("valid");
  });

  it("reads expired keys again before the refresh interval of unknown kids has passed", async () => {
    const key = await createKey("k1");
    const jwks = createFakeJwks([key.jwk]);
    const verify = createVerifier(jwks, { jwksMaxAgeMs: 5_000, jwksRefreshIntervalMs: 30_000 });
    expect((await verify(await signToken(key))).status).toBe("valid");
    vi.advanceTimersByTime(5_000);
    expect((await verify(await signToken(key))).status).toBe("valid");
    expect(jwks.reads).toBe(2);
  });

  it("keeps the keys it has when a read yields no usable key", async () => {
    const key = await createKey("k1");
    const jwks = createFakeJwks([]);
    const verify = createVerifier(jwks);
    expect(await verify(await signToken(key))).toEqual({
      status: "unavailable",
      cause: expect.objectContaining({ message: "the JWKS lists no usable RS256 key" }),
    });
    jwks.keys = [key.jwk];
    vi.advanceTimersByTime(1_000);
    expect((await verify(await signToken(key))).status).toBe("valid");
    jwks.keys = [{ kty: "EC", kid: "k2" }];
    vi.advanceTimersByTime(10_000);
    await verify(await signToken(await createKey("k2")));
    expect(jwks.reads).toBe(3);
    expect((await verify(await signToken(key))).status).toBe("valid");
  });

  it("uses only public RS256 verification keys", async () => {
    const key = await createKey("k1");
    const { privateKey } = await generateKeyPair("RS256", { extractable: true });
    const unusable: JWK[] = [
      { ...key.jwk, kid: "enc", use: "enc" },
      { ...key.jwk, kid: "oaep", alg: "RSA-OAEP" },
      { ...key.jwk, kid: "ops", key_ops: [] },
      { ...(await exportJWK(privateKey)), kid: "private" },
    ];
    const jwks = createFakeJwks(unusable);
    const verify = createVerifier(jwks);
    expect(await verify(await signToken({ ...key, jwk: { ...key.jwk, kid: "enc" } }))).toEqual({
      status: "unavailable",
      cause: expect.objectContaining({ message: "the JWKS lists no usable RS256 key" }),
    });
  });

  it("is unavailable when a refresh for an unknown kid fails after the keys expired", async () => {
    const key = await createKey("k1");
    const jwks = createFakeJwks([key.jwk]);
    const verify = createVerifier(jwks, {
      fetchJson: async (url) => {
        vi.advanceTimersByTime(2_000);
        return jwks.fetchJson(url);
      },
    });
    const token = await signToken(key);
    expect((await verify(token)).status).toBe("valid");
    vi.advanceTimersByTime(58_000);
    jwks.failing = true;
    expect(await verify(await signToken(await createKey("k2")))).toEqual({
      status: "unavailable",
      cause: expect.objectContaining({ message: "connection refused" }),
    });
  });

  it("recovers when reading the JWKS throws at once", async () => {
    const key = await createKey("k1");
    let throwing = true;
    const verify = createVerifier(createFakeJwks([key.jwk]), {
      fetchJson: () => {
        if (throwing) throw new Error("no route to host");
        return Promise.resolve({ keys: [key.jwk] });
      },
    });
    expect(await verify(await signToken(key))).toMatchObject({ status: "unavailable" });
    throwing = false;
    vi.advanceTimersByTime(1_000);
    expect((await verify(await signToken(key))).status).toBe("valid");
  });
});

describe("authenticateProductRequest", () => {
  it("puts the caller of a valid platform JWT into the request context", async () => {
    const key = await createKey("k1");
    const app = await createApp(createVerifier(createFakeJwks([key.jwk])));
    const token = await signToken(key, { claims: { act: { sub: "app_1" } } });
    const response = await app.request("/caller", { headers: { authorization: `Bearer ${token}` } });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      sub: "usr_1",
      tenantId: "ten_1",
      act: { sub: "app_1" },
      clientId: "platform",
    });
  });

  it("refuses the JWT of an operator, who has no tenant to act in", async () => {
    const key = await createKey("k1");
    const issuers = { ...ISSUERS, operatorIssuer: OPERATOR_ISSUER };
    const app = await createApp(createVerifier(createFakeJwks([key.jwk]), { issuers }));
    const token = await signToken(key, { claims: { iss: OPERATOR_ISSUER, tenantId: undefined } });
    const response = await app.request("/caller", { headers: { authorization: `Bearer ${token}` } });
    expect(response.status).toBe(401);
  });

  it("answers 401 without a valid platform JWT and 503 when the JWKS cannot be read", async () => {
    const key = await createKey("k1");
    const jwks = createFakeJwks([key.jwk]);
    const app = await createApp(createVerifier(jwks));
    const missing = await app.request("/caller");
    expect(missing.status).toBe(401);
    expect(missing.headers.get("www-authenticate")).toBe("Bearer");
    expect(await missing.json()).toMatchObject({ errors: [{ status: "401", code: "unauthenticated" }] });
    const wrongAudience = await signToken(key, { claims: { aud: "other" } });
    const refused = await app.request("/caller", { headers: { authorization: `Bearer ${wrongAudience}` } });
    expect(refused.status).toBe(401);
    jwks.failing = true;
    vi.advanceTimersByTime(60_000);
    const unavailable = await app.request("/caller", {
      headers: { authorization: `Bearer ${await signToken(key)}` },
    });
    expect(unavailable.status).toBe(503);
    expect(await unavailable.json()).toMatchObject({
      errors: [{ status: "503", code: "platform_unavailable" }],
    });
  });

  it("logs no refused token, a JWKS that cannot be read once, and the caller of a failed request", async () => {
    const key = await createKey("k1");
    const jwks = createFakeJwks([key.jwk]);
    const entries: ILogEntry[] = [];
    const app = await createApp(createVerifier(jwks), entries);
    const call = async (path: string, claims: Record<string, unknown> = {}): Promise<number> => {
      const token = await signToken(key, { claims });
      return (await app.request(path, { headers: { authorization: `Bearer ${token}` } })).status;
    };
    expect((await app.request("/caller")).status).toBe(401);
    expect(await call("/caller", { aud: "other" })).toBe(401);
    expect(entries).toEqual([]);

    expect(await call("/failing", { act: { sub: "app_1" } })).toBe(500);
    expect(entries).toHaveLength(1);
    expect(entries[0]).toMatchObject({
      level: "error",
      msg: "request failed",
      operationId: "fail",
      sub: "usr_1",
      tenantId: "ten_1",
      act: { sub: "app_1" },
      traceId: expect.stringMatching(/^[0-9a-f]{32}$/u),
      spanId: expect.stringMatching(/^[0-9a-f]{16}$/u),
      error: { name: "Error" },
    });
    expect(JSON.stringify(entries)).not.toContain("secret of the handler");

    jwks.failing = true;
    vi.advanceTimersByTime(60_000);
    expect(await call("/caller")).toBe(503);
    expect(entries).toHaveLength(2);
    expect(entries[1]).toMatchObject({
      level: "error",
      msg: "request failed",
      code: "platform_unavailable",
      error: { name: "Error" },
    });
    expect(entries[1]).not.toHaveProperty("sub");
    expect(JSON.stringify(entries)).not.toContain("connection refused");
  });
});

/** A Valkey store of a service; fails the test when the store cannot be created. */
function valkeyStoreOf(valkey: IIdempotencyValkey, service: string) {
  const store = createValkeyIdempotencyStore({ valkey, service });
  if (!store.isOk) throw new Error(store.error.detail);
  return store.value;
}

describe("createValkeyIdempotencyStore", () => {
  it("claims a key once, saves and removes its record under the service's prefix", async () => {
    const valkey = createFakeValkey();
    const store = valkeyStoreOf(valkey, "gateway");
    const record = { fingerprint: "f1", state: "processing" as const, expiresAt: Date.now() + 60_000 };
    expect(await store.claim("ten_1:createThing:k1", record)).toEqual({ isOk: true, value: undefined });
    expect(await store.claim("ten_1:createThing:k1", { ...record, fingerprint: "f2" })).toEqual({
      isOk: true,
      value: record,
    });
    const completed = { ...record, state: "completed" as const, status: 201, body: "{}" };
    await store.save("ten_1:createThing:k1", completed);
    expect(JSON.parse(valkey.entries.get("fundus:idempotency:gateway:ten_1:createThing:k1") ?? "")).toEqual(
      completed,
    );
    await store.remove("ten_1:createThing:k1");
    expect(valkey.entries.size).toBe(0);
  });

  it("keeps the records of services sharing one Valkey apart", async () => {
    const valkey = createFakeValkey();
    const gateway = valkeyStoreOf(valkey, "gateway");
    const notes = valkeyStoreOf(valkey, "notes");
    const record = { fingerprint: "f1", state: "processing" as const, expiresAt: Date.now() + 60_000 };
    expect(await gateway.claim("ten_1:usr_1:createThing:k1", record)).toEqual({
      isOk: true,
      value: undefined,
    });
    expect(await notes.claim("ten_1:usr_1:createThing:k1", record)).toEqual({ isOk: true, value: undefined });
    expect(valkey.entries.size).toBe(2);
  });

  it("refuses a service that is no slug", () => {
    expect(createValkeyIdempotencyStore({ valkey: createFakeValkey(), service: "a:b" })).toMatchObject({
      isOk: false,
      error: { code: "invalid_config", detail: "a:b is no service slug." },
    });
  });
});
