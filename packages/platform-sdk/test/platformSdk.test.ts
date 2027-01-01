import { FundusError, ok } from "@fundusstack/platform-sdk/core";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import {
  createPlatformClient as createResultClient,
  type IDeliverableEvent,
  type IPlatformCredential,
  type IPlatformTransport,
  createServiceCredentials,
  moduleFetch,
} from "@fundusstack/platform-sdk";
import { unwrapped, valueOf } from "./support/unwrapped.ts";

/** A client of the SDK whose methods give values and throw errors, as the tests check them. */
function createPlatformClient(input: Parameters<typeof createResultClient>[0]) {
  return unwrapped(createResultClient(input));
}

/** A request the stub platform received. */
interface StubRequest {
  readonly method: string;
  readonly url: URL;
  /** The request headers, names in lower case. */
  readonly headers: Readonly<Record<string, string | undefined>>;
  readonly body: string;
}

/** What the stub platform answers. */
interface StubAnswer {
  readonly status: number;
  readonly body?: unknown;
  readonly headers?: Record<string, string>;
}

/** The stub of the platform a test talks to, served by MSW. */
interface StubPlatform {
  /** `http://127.0.0.1:8420`. */
  readonly url: string;
  /** Every request, in order. */
  readonly requests: StubRequest[];
  /** Answers the requests to one path. */
  readonly answer: (path: string, handler: (request: StubRequest) => StubAnswer) => void;
}

/** The token endpoint and the API paths under test. */
const TOKEN = "/api/platform/v1/auth/oauth/token";
const EVALUATIONS = "/api/platform/v1/authz/evaluations";
const RESOURCES = "/api/platform/v1/authz/resources";
const SUBJECT_EVALUATIONS = "/api/platform/v1/authz/subject-evaluations";
const SUBJECT_RESOURCES = "/api/platform/v1/authz/subject-resources";
const RELATIONSHIPS = "/api/platform/v1/authz/relationships";
const RELATIONSHIP_UPDATES = "/api/platform/v1/authz/relationship-updates";
const EVENTS = "/api/platform/v1/events";
const ORGANIZATION = "/api/platform/v1/organization";

/** The address of the stub platform. */
const PLATFORM_URL = "http://127.0.0.1:8420";

let platform: StubPlatform;

/** Answers the requests to the stub platform; a request to anywhere else fails the test. */
const server = setupServer();
beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterAll(() => server.close());

beforeEach(() => {
  const handlers = new Map<string, (request: StubRequest) => StubAnswer>();
  const requests: StubRequest[] = [];
  server.use(
    http.all(`${PLATFORM_URL}/*`, async ({ request: incoming }) => {
      const request: StubRequest = {
        method: incoming.method,
        url: new URL(incoming.url),
        headers: Object.fromEntries(incoming.headers),
        body: await incoming.text(),
      };
      requests.push(request);
      const answer = handlers.get(request.url.pathname)?.(request) ?? { status: 404 };
      return new HttpResponse(
        typeof answer.body === "string" || answer.body === undefined
          ? (answer.body ?? null)
          : JSON.stringify(answer.body),
        { status: answer.status, headers: { "content-type": "application/json", ...answer.headers } },
      );
    }),
  );
  platform = { url: PLATFORM_URL, requests, answer: (path, handler) => handlers.set(path, handler) };
});

afterEach(() => {
  vi.useRealTimers();
  server.resetHandlers();
});

/** An unsigned JWT with the claims the SDK reads. */
function jwt(claims: Record<string, unknown>): string {
  return `${base64UrlJson({ alg: "none" })}.${base64UrlJson(claims)}.`;
}

/** A value as base64url-encoded JSON. */
function base64UrlJson(value: unknown): string {
  return Buffer.from(JSON.stringify(value)).toString("base64url");
}

/** The token endpoint of the stub: one numbered credential per request, for the tenant in `resource`. */
function issueCredentials(expiresIn = 300): void {
  let issued = 0;
  platform.answer(TOKEN, (request) => {
    issued += 1;
    const tenantId = new URLSearchParams(request.body).get("resource")?.replace("urn:fundus:tenant:", "");
    return {
      status: 200,
      body: {
        access_token: jwt({ iss: `${platform.url}/`, tenantId, sub: "gateway", n: issued }),
        token_type: "Bearer",
        expires_in: expiresIn,
      },
    };
  });
}

/** Evaluations answer every check as allowed. */
function allowEverything(): void {
  platform.answer(EVALUATIONS, (request) => ({
    status: 200,
    body: evaluations(...(JSON.parse(request.body) as ChecksDocument).data.attributes.checks.map(() => true)),
  }));
}

/** The request document of an evaluation. */
type ChecksDocument = { readonly data: { readonly attributes: { readonly checks: unknown[] } } };

/** The answer of an evaluation with these results. */
function evaluations(...allowed: boolean[]): unknown {
  const results = allowed.map((value) => ({ isAllowed: value }));
  return {
    data: { type: "evaluations", id: "01900000-001c-7310-8000-000000000000", attributes: { results } },
  };
}

/** An `evaluations` document as the operation for subjects answers it. */
function subjectAnswerOf(document: unknown): unknown {
  const { data } = document as { readonly data: object };
  return { data: { ...data, type: "subject-evaluations" } };
}

/** A resource of `GET /authz/resources`. */
function resourceOf(id: string): unknown {
  return { type: "resources", id, attributes: { resourceType: "gateway/server" } };
}

/**
 * A transport that sends `token` as it is, so the tests reach the client's
 * handling of a credential without a token request.
 */
function bearerTransport(token: string): IPlatformTransport {
  const claims = claimsOf(token);
  const credential = { token, issuer: String(claims.iss), tenantId: String(claims.tenantId) };
  return { credential: async () => ok(credential) };
}

/** A client of tenant `01900000-0001-7413-8100-000000000000` with a JWT that needs no token request. */
function bearerClient(): ReturnType<typeof createPlatformClient> {
  return createPlatformClient({
    platformUrl: platform.url,
    transport: bearerTransport(
      jwt({ iss: `${platform.url}/`, tenantId: "01900000-0001-7413-8100-000000000000" }),
    ),
  });
}

/** A client of tenant `01900000-0001-7413-8100-000000000000` with the service's own JWT. */
function productClient(): ReturnType<typeof createPlatformClient> {
  issueCredentials();
  return createPlatformClient({
    platformUrl: platform.url,
    transport: serviceCredentials().forTenant("01900000-0001-7413-8100-000000000000"),
  });
}

/** The requests to one path. */
function requestsTo(path: string): StubRequest[] {
  return platform.requests.filter((request) => request.url.pathname === path);
}

/** The claims of the bearer token of a request. */
function bearerClaims(request: StubRequest | undefined): Record<string, unknown> {
  const token = request?.headers.authorization?.replace("Bearer ", "") ?? "";
  return JSON.parse(Buffer.from(token.split(".")[1] ?? "", "base64url").toString("utf8")) as Record<
    string,
    unknown
  >;
}

/** The rejection of a promise. */
async function rejectionOf(promise: Promise<unknown>): Promise<FundusError> {
  const error = await promise.then(
    () => undefined,
    (reason: unknown) => reason,
  );
  expect(error).toBeInstanceOf(FundusError);
  return error as FundusError;
}

describe("client credentials", () => {
  it("requests a credential for the tenant with the client credentials grant", async () => {
    issueCredentials();
    allowEverything();
    const platformClient = createPlatformClient({
      platformUrl: platform.url,
      transport: serviceCredentials().forTenant("01900000-0001-7413-8100-000000000000"),
    });

    await platformClient.authz.check({ resource: "gateway/server:srv_1", permission: "call" });

    const [tokenRequest] = requestsTo(TOKEN);
    expect(tokenRequest?.method).toBe("POST");
    expect(tokenRequest?.headers["content-type"]).toBe("application/x-www-form-urlencoded");
    expect(tokenRequest?.headers.authorization).toBe(
      `Basic ${Buffer.from("gateway:s3cret+%C3%BC").toString("base64")}`,
    );
    expect(Object.fromEntries(new URLSearchParams(tokenRequest?.body))).toEqual({
      grant_type: "client_credentials",
      resource: "urn:fundus:tenant:01900000-0001-7413-8100-000000000000",
      audience: "platform",
    });
    expect(bearerClaims(requestsTo(EVALUATIONS)[0])).toMatchObject({
      tenantId: "01900000-0001-7413-8100-000000000000",
    });
  });

  it("caches one credential per tenant and shares concurrent requests", async () => {
    issueCredentials();
    allowEverything();
    const credentials = serviceCredentials();
    const tenantA = createPlatformClient({
      platformUrl: platform.url,
      transport: credentials.forTenant("01900000-0001-7413-8100-000000000000"),
    });
    const tenantB = createPlatformClient({
      platformUrl: platform.url,
      transport: credentials.forTenant("01900000-0001-7423-8200-000000000000"),
    });
    const check = { resource: "gateway/server:srv_1", permission: "call" };

    await Promise.all([tenantA.authz.check(check), tenantA.authz.check(check), tenantB.authz.check(check)]);
    await tenantA.authz.check(check);

    expect(requestsTo(TOKEN)).toHaveLength(2);
    const credentialsUsed = requestsTo(EVALUATIONS).map((request) => bearerClaims(request));
    const tenantIds = credentialsUsed.flatMap((claims) =>
      typeof claims.tenantId === "string" ? [claims.tenantId] : [],
    );
    expect(tenantIds.toSorted((a, b) => a.localeCompare(b))).toEqual([
      "01900000-0001-7413-8100-000000000000",
      "01900000-0001-7413-8100-000000000000",
      "01900000-0001-7413-8100-000000000000",
      "01900000-0001-7423-8200-000000000000",
    ]);
    const tokensOfTenantA = credentialsUsed
      .filter((claims) => claims.tenantId === "01900000-0001-7413-8100-000000000000")
      .map((claims) => claims.n);
    expect(new Set(tokensOfTenantA).size).toBe(1);
  });

  it("renews a credential shortly before it expires", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    issueCredentials(300);
    allowEverything();
    const client = createPlatformClient({
      platformUrl: platform.url,
      transport: serviceCredentials().forTenant("01900000-0001-7413-8100-000000000000"),
    });
    const check = { resource: "gateway/server:srv_1", permission: "call" };

    await client.authz.check(check);
    vi.advanceTimersByTime(289_000);
    await client.authz.check(check);
    vi.advanceTimersByTime(2_000);
    await client.authz.check(check);

    expect(requestsTo(TOKEN)).toHaveLength(2);
    expect(requestsTo(EVALUATIONS).map((request) => bearerClaims(request).n)).toEqual([1, 1, 2]);
  });

  it("gets a new credential and retries once when the platform answers 401", async () => {
    issueCredentials();
    let calls = 0;
    platform.answer(EVALUATIONS, () => {
      calls += 1;
      return calls === 1
        ? {
            status: 401,
            body: { errors: [{ status: "401", code: "unauthenticated", title: "Unauthorized" }] },
          }
        : { status: 200, body: evaluations(false) };
    });
    const client = createPlatformClient({
      platformUrl: platform.url,
      transport: serviceCredentials().forTenant("01900000-0001-7413-8100-000000000000"),
    });

    expect(await client.authz.check({ resource: "gateway/server:srv_1", permission: "call" })).toBe(false);
    expect(requestsTo(EVALUATIONS).map((request) => bearerClaims(request).n)).toEqual([1, 2]);
  });

  it("maps a refused grant to FundusError and does not cache it", async () => {
    platform.answer(TOKEN, () => ({
      status: 400,
      body: { error: "invalid_target", error_description: "this product is not enabled for the tenant" },
    }));
    const client = createPlatformClient({
      platformUrl: platform.url,
      transport: serviceCredentials().forTenant("01900000-0001-7413-8100-000000000000"),
    });
    const check = { resource: "gateway/server:srv_1", permission: "call" };

    const error = await rejectionOf(client.authz.check(check));
    await rejectionOf(client.authz.check(check));

    expect(error).toMatchObject({ code: "forbidden", status: 400 });
    expect(error.details?.["errors"]).toContainEqual(expect.objectContaining({ code: "invalid_target" }));
    expect(requestsTo(TOKEN)).toHaveLength(2);
    expect(requestsTo(EVALUATIONS)).toHaveLength(0);
  });

  it("refuses a tenant id that is none", async () => {
    const client = createPlatformClient({
      platformUrl: platform.url,
      transport: serviceCredentials().forTenant("01900000-0001-7413-8100-000000000000&resource=x"),
    });

    const error = await rejectionOf(client.authz.check({ resource: "a:b", permission: "c" }));

    expect(error.code).toBe("bad_request");
    expect(platform.requests).toHaveLength(0);
  });
  it("drops a credential rejected twice and requests a new one for the next call", async () => {
    issueCredentials();
    platform.answer(EVALUATIONS, () => ({ status: 401 }));
    const client = createPlatformClient({
      platformUrl: platform.url,
      transport: serviceCredentials().forTenant("01900000-0001-7413-8100-000000000000"),
    });
    const check = { resource: "gateway/server:srv_1", permission: "call" };

    expect((await rejectionOf(client.authz.check(check))).code).toBe("unauthenticated");
    await rejectionOf(client.authz.check(check));

    expect(requestsTo(EVALUATIONS).map((request) => bearerClaims(request).n)).toEqual([1, 2, 3, 4]);
  });

  it("keeps Retry-After of a rate-limited grant", async () => {
    platform.answer(TOKEN, () => ({
      status: 429,
      headers: { "retry-after": "30" },
      body: { error: "rate_limited" },
    }));
    const client = createPlatformClient({
      platformUrl: platform.url,
      transport: serviceCredentials().forTenant("01900000-0001-7413-8100-000000000000"),
    });

    const error = await rejectionOf(client.authz.check({ resource: "a:b", permission: "c" }));

    expect(error).toMatchObject({ code: "rate_limited", status: 429, details: { retryAfter: 30 } });
  });
});

/** The claims of a JWT. */
function claimsOf(token: string | undefined): Record<string, unknown> {
  return JSON.parse(Buffer.from(token?.split(".")[1] ?? "", "base64url").toString("utf8")) as Record<
    string,
    unknown
  >;
}

/**
 * The token endpoint of the stub as the platform issues service JWTs: for
 * `client_credentials` `sub` is the service, for `token-exchange` the `sub`
 * of the subject token and for `jwt-bearer` the `sub` of the assertion, both
 * with the service in `act`; `aud` is the requested receiver, `n` counts the
 * JWTs issued.
 */
function issueServiceTokens(expiresIn = 60): void {
  let issued = 0;
  platform.answer(TOKEN, (request) => {
    issued += 1;
    const form = new URLSearchParams(request.body);
    const audience = form.get("audience") ?? "platform";
    const presented = form.get("subject_token") ?? form.get("assertion");
    const subject = presented === null ? undefined : claimsOf(presented);
    const claims =
      subject === undefined
        ? { sub: "gateway", tenantId: form.get("resource")?.replace("urn:fundus:tenant:", "") }
        : { sub: subject.sub, tenantId: subject.tenantId, act: { sub: "gateway" } };
    return {
      status: 200,
      body: {
        access_token: jwt({ iss: `${platform.url}/`, aud: audience, ...claims, n: issued }),
        token_type: "Bearer",
        expires_in: expiresIn,
      },
    };
  });
}

/** The service credentials of the stub service with its client secret. */
function serviceCredentials(): ReturnType<typeof createServiceCredentials> {
  return createServiceCredentials({
    platformUrl: platform.url,
    serviceSlug: "gateway",
    authentication: { clientSecret: "s3cret ü" },
  });
}

/** The JWT the stub service received for a request of alice. */
const RECEIVED = jwt({
  iss: "http://127.0.0.1:8420/",
  aud: "gateway",
  sub: "01900000-0002-7413-8100-000000000000",
  tenantId: "01900000-0001-7413-8100-000000000000",
});

describe("service credentials", () => {
  it("gets a JWT of the service for itself, for the platform or another receiver", async () => {
    issueServiceTokens();
    allowEverything();
    const credentials = serviceCredentials();
    const client = createPlatformClient({
      platformUrl: platform.url,
      transport: credentials.forTenant("01900000-0001-7413-8100-000000000000"),
    });

    await client.authz.check({ resource: "gateway/server:srv_1", permission: "call" });
    const forWiki = await credentials
      .forTenant("01900000-0001-7413-8100-000000000000", { audience: "wiki" })
      .credential()
      .then(valueOf);

    expect(bearerClaims(requestsTo(EVALUATIONS)[0])).toMatchObject({
      sub: "gateway",
      aud: "platform",
      tenantId: "01900000-0001-7413-8100-000000000000",
    });
    expect(bearerClaims(requestsTo(EVALUATIONS)[0])).not.toHaveProperty("act");
    expect(claimsOf(forWiki.token)).toMatchObject({ sub: "gateway", aud: "wiki" });
    expect(requestsTo(TOKEN).map((request) => new URLSearchParams(request.body).get("audience"))).toEqual([
      "platform",
      "wiki",
    ]);
  });

  it("exchanges the received JWT for one of the receiver and never sends it on", async () => {
    issueServiceTokens();
    allowEverything();
    const client = createPlatformClient({
      platformUrl: platform.url,
      transport: serviceCredentials().exchange(RECEIVED),
    });

    await client.authz.check({ resource: "gateway/server:srv_1", permission: "call" });

    const [tokenRequest] = requestsTo(TOKEN);
    expect(tokenRequest?.headers.authorization).toBe(
      `Basic ${Buffer.from("gateway:s3cret+%C3%BC").toString("base64")}`,
    );
    expect(Object.fromEntries(new URLSearchParams(tokenRequest?.body))).toEqual({
      grant_type: "urn:ietf:params:oauth:grant-type:token-exchange",
      subject_token: RECEIVED,
      subject_token_type: "urn:ietf:params:oauth:token-type:access_token",
      audience: "platform",
    });
    const [evaluation] = requestsTo(EVALUATIONS);
    expect(evaluation?.headers.authorization).not.toBe(`Bearer ${RECEIVED}`);
    expect(bearerClaims(evaluation)).toMatchObject({
      sub: "01900000-0002-7413-8100-000000000000",
      act: { sub: "gateway" },
      aud: "platform",
      tenantId: "01900000-0001-7413-8100-000000000000",
    });
  });

  it("caches one exchanged JWT per received JWT and receiver", async () => {
    issueServiceTokens();
    const credentials = serviceCredentials();
    const other = jwt({ ...claimsOf(RECEIVED), sub: "01900000-0002-7423-8200-000000000000" });

    const first = await Promise.all([
      credentials.exchange(RECEIVED).credential().then(valueOf),
      credentials.exchange(RECEIVED).credential().then(valueOf),
    ]);
    const again = await credentials.exchange(RECEIVED).credential().then(valueOf);
    const forWiki = await credentials.exchange(RECEIVED, { audience: "wiki" }).credential().then(valueOf);
    const forOther = await credentials.exchange(other).credential().then(valueOf);

    expect(new Set([...first, again].map((credential) => credential.token)).size).toBe(1);
    expect(claimsOf(forWiki.token)).toMatchObject({ aud: "wiki", act: { sub: "gateway" } });
    expect(claimsOf(forOther.token)).toMatchObject({ sub: "01900000-0002-7423-8200-000000000000" });
    expect(requestsTo(TOKEN)).toHaveLength(3);
  });

  it("renews a JWT of 60 seconds ten seconds before it expires", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    issueServiceTokens(60);
    const transport = serviceCredentials().forTenant("01900000-0001-7413-8100-000000000000");

    const first = await transport.credential().then(valueOf);
    vi.advanceTimersByTime(49_000);
    const cached = await transport.credential().then(valueOf);
    vi.advanceTimersByTime(2_000);
    const renewed = await transport.credential().then(valueOf);

    expect([first, cached, renewed].map((credential) => claimsOf(credential.token).n)).toEqual([1, 1, 2]);
  });

  it("exchanges again when the receiver answers 401", async () => {
    issueServiceTokens();
    let calls = 0;
    platform.answer(EVALUATIONS, () => {
      calls += 1;
      return calls === 1 ? { status: 401 } : { status: 200, body: evaluations(true) };
    });
    const client = createPlatformClient({
      platformUrl: platform.url,
      transport: serviceCredentials().exchange(RECEIVED),
    });

    expect(await client.authz.check({ resource: "gateway/server:srv_1", permission: "call" })).toBe(true);
    expect(requestsTo(EVALUATIONS).map((request) => bearerClaims(request).n)).toEqual([1, 2]);
  });

  it("refuses an exchanged JWT of another tenant", async () => {
    platform.answer(TOKEN, () => ({
      status: 200,
      body: {
        access_token: jwt({ iss: `${platform.url}/`, tenantId: "01900000-0001-7423-8200-000000000000" }),
        token_type: "Bearer",
        expires_in: 60,
      },
    }));

    const error = await rejectionOf(serviceCredentials().exchange(RECEIVED).credential().then(valueOf));

    expect(error.code).toBe("unauthenticated");
  });

  it("maps a refused exchange to FundusError", async () => {
    platform.answer(TOKEN, () => ({
      status: 400,
      body: { error: "invalid_grant", error_description: "The subject_token is not valid for this service." },
    }));

    const error = await rejectionOf(serviceCredentials().exchange(RECEIVED).credential().then(valueOf));

    expect(error).toMatchObject({ code: "bad_request", status: 400 });
    expect(error.details?.["errors"]).toContainEqual(expect.objectContaining({ code: "invalid_grant" }));
  });

  it("refuses to exchange a token that is not a platform JWT", async () => {
    const error = await rejectionOf(serviceCredentials().exchange("not-a-jwt").credential().then(valueOf));
    expect(error.code).toBe("unauthenticated");
  });

  /** The parameters of an RSA key of 2048 bits. */
  const rsa = { modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" };

  it.each<{
    readonly name: string;
    readonly generate: RsaHashedKeyGenParams | EcKeyGenParams;
    readonly verify: AlgorithmIdentifier | RsaPssParams | EcdsaParams;
  }>([
    { name: "RS256", generate: { name: "RSASSA-PKCS1-v1_5", ...rsa }, verify: "RSASSA-PKCS1-v1_5" },
    { name: "PS256", generate: { name: "RSA-PSS", ...rsa }, verify: { name: "RSA-PSS", saltLength: 32 } },
    {
      name: "ES256",
      generate: { name: "ECDSA", namedCurve: "P-256" },
      verify: { name: "ECDSA", hash: "SHA-256" },
    },
  ])("authenticates with private_key_jwt and an $name assertion", async ({ name, generate, verify }) => {
    issueServiceTokens();
    const keys = await crypto.subtle.generateKey(generate, false, ["sign", "verify"]);
    const credentials = createServiceCredentials({
      platformUrl: platform.url,
      serviceSlug: "gateway",
      authentication: { privateKey: keys.privateKey, keyId: "key-1" },
    });

    await credentials.exchange(RECEIVED).credential().then(valueOf);
    await credentials.forTenant("01900000-0001-7413-8100-000000000000").credential().then(valueOf);

    const forms = requestsTo(TOKEN).map((request) => new URLSearchParams(request.body));
    expect(requestsTo(TOKEN).map((request) => request.headers.authorization)).toEqual([undefined, undefined]);
    expect(forms.map((form) => form.get("client_assertion_type"))).toEqual([
      "urn:ietf:params:oauth:client-assertion-type:jwt-bearer",
      "urn:ietf:params:oauth:client-assertion-type:jwt-bearer",
    ]);
    const assertions = forms.map((form) => form.get("client_assertion") ?? "");
    const [header, payload, signature] = (assertions[0] ?? "").split(".");
    expect(JSON.parse(Buffer.from(header ?? "", "base64url").toString("utf8"))).toEqual({
      alg: name,
      typ: "JWT",
      kid: "key-1",
    });
    const claims = claimsOf(assertions[0]);
    expect(claims).toMatchObject({
      iss: "gateway",
      sub: "gateway",
      aud: `${platform.url}/api/platform/v1/auth/oauth/token`,
    });
    expect(Number(claims.exp) - Number(claims.iat)).toBe(60);
    expect(claimsOf(assertions[1]).jti).not.toBe(claims.jti);
    expect(
      await crypto.subtle.verify(
        verify,
        keys.publicKey,
        Buffer.from(signature ?? "", "base64url"),
        new TextEncoder().encode(`${header}.${payload}`),
      ),
    ).toBe(true);
  });

  it("refuses a key that signs no supported algorithm", async () => {
    const keys = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-384" }, false, [
      "sign",
      "verify",
    ]);
    const credentials = createServiceCredentials({
      platformUrl: platform.url,
      serviceSlug: "gateway",
      authentication: { privateKey: keys.privateKey },
    });

    const error = await rejectionOf(credentials.exchange(RECEIVED).credential().then(valueOf));

    expect(error.code).toBe("bad_request");
    expect(platform.requests).toHaveLength(0);
  });
});

describe("work for a user", () => {
  /** The user the stub service works for. */
  const ALICE = "01900000-0002-7413-8100-000000000000";

  /** The tenant of alice. */
  const ACME = "01900000-0001-7413-8100-000000000000";

  /** Service credentials of the stub service with a new ECDSA P-256 key. */
  async function keyedCredentials(): Promise<{
    readonly credentials: ReturnType<typeof createServiceCredentials>;
    readonly publicKey: CryptoKey;
  }> {
    const keys = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, false, [
      "sign",
      "verify",
    ]);
    const credentials = createServiceCredentials({
      platformUrl: platform.url,
      serviceSlug: "gateway",
      authentication: { privateKey: keys.privateKey, keyId: "key-1" },
    });
    return { credentials, publicKey: keys.publicKey };
  }

  it("gets a JWT for the user with the jwt-bearer grant: sub the user, act the service", async () => {
    issueServiceTokens();
    allowEverything();
    const { credentials, publicKey } = await keyedCredentials();
    const client = createPlatformClient({
      platformUrl: platform.url,
      transport: credentials.forUser(ACME, ALICE),
    });

    await client.authz.check({ resource: "gateway/server:srv_1", permission: "call" });
    const forWiki = await credentials.forUser(ACME, ALICE, { audience: "wiki" }).credential().then(valueOf);

    expect(bearerClaims(requestsTo(EVALUATIONS)[0])).toMatchObject({
      sub: ALICE,
      act: { sub: "gateway" },
      aud: "platform",
      tenantId: ACME,
    });
    expect(claimsOf(forWiki.token)).toMatchObject({ sub: ALICE, act: { sub: "gateway" }, aud: "wiki" });
    const [form] = requestsTo(TOKEN).map((request) => new URLSearchParams(request.body));
    expect(form?.get("grant_type")).toBe("urn:ietf:params:oauth:grant-type:jwt-bearer");
    expect(form?.get("audience")).toBe("platform");
    expect(form?.get("client_assertion_type")).toBe("urn:ietf:params:oauth:client-assertion-type:jwt-bearer");
    expect(requestsTo(TOKEN)[0]?.headers.authorization).toBeUndefined();
    const assertion = form?.get("assertion") ?? "";
    expect(claimsOf(assertion)).toMatchObject({
      iss: "gateway",
      sub: ALICE,
      tenantId: ACME,
      aud: `${platform.url}/api/platform/v1/auth/oauth/token`,
    });
    expect(claimsOf(assertion).jti).not.toBe(claimsOf(form?.get("client_assertion") ?? "").jti);
    const [header, payload, signature] = assertion.split(".");
    expect(
      await crypto.subtle.verify(
        { name: "ECDSA", hash: "SHA-256" },
        publicKey,
        Buffer.from(signature ?? "", "base64url"),
        new TextEncoder().encode(`${header}.${payload}`),
      ),
    ).toBe(true);
  });

  it("caches one JWT per user and receiver and signs a new assertion for each request", async () => {
    issueServiceTokens();
    const { credentials } = await keyedCredentials();

    const [first, second] = await Promise.all([
      credentials.forUser(ACME, ALICE).credential().then(valueOf),
      credentials.forUser(ACME, ALICE).credential().then(valueOf),
    ]);
    await credentials.forUser(ACME, ALICE, { audience: "wiki" }).credential().then(valueOf);
    await credentials.forUser(ACME, "01900000-0002-7413-8100-000000000001").credential().then(valueOf);

    expect(second.token).toBe(first.token);
    const assertions = requestsTo(TOKEN).map((request) => new URLSearchParams(request.body).get("assertion"));
    expect(assertions).toHaveLength(3);
    expect(new Set(assertions.map((assertion) => claimsOf(assertion ?? "").jti)).size).toBe(3);
  });

  it("asks again when the receiver answers 401", async () => {
    issueServiceTokens();
    let calls = 0;
    platform.answer(EVALUATIONS, () => {
      calls += 1;
      return calls === 1
        ? { status: 401, body: { errors: [{ code: "unauthenticated" }] } }
        : { status: 200, body: evaluations(true) };
    });
    const { credentials } = await keyedCredentials();
    const client = createPlatformClient({
      platformUrl: platform.url,
      transport: credentials.forUser(ACME, ALICE),
    });

    await client.authz.check({ resource: "gateway/server:srv_1", permission: "call" });

    expect(requestsTo(TOKEN)).toHaveLength(2);
  });

  it("maps a missing delegation to FundusError", async () => {
    platform.answer(TOKEN, () => ({
      status: 400,
      body: { error: "invalid_grant", error_description: "The assertion is not valid for this service." },
    }));
    const { credentials } = await keyedCredentials();

    const error = await rejectionOf(credentials.forUser(ACME, ALICE).credential().then(valueOf));

    expect(error.details?.["errors"]).toContainEqual(expect.objectContaining({ code: "invalid_grant" }));
  });

  it.each([
    { name: "a client secret", tenantId: ACME, userId: ALICE, secret: true },
    { name: "a user id that is no id", tenantId: ACME, userId: "alice", secret: false },
    { name: "a tenant id that is no id", tenantId: "acme", userId: ALICE, secret: false },
  ])("refuses $name without asking the platform", async ({ tenantId, userId, secret }) => {
    const credentials = secret ? serviceCredentials() : (await keyedCredentials()).credentials;

    const error = await rejectionOf(credentials.forUser(tenantId, userId).credential().then(valueOf));

    expect(error.code).toBe("bad_request");
    expect(platform.requests).toHaveLength(0);
  });
});

describe("internal address", () => {
  /** The platform's address inside the installation in these tests. */
  const INTERNAL_URL = "https://platform.internal:3443";

  /** A `fetch` that records where each request goes and hands it to the stub platform. */
  function recordingFetch(sentTo: string[]): (request: Request) => Promise<Response> {
    return async (request) => {
      sentTo.push(request.url);
      const url = new URL(request.url);
      return fetch(new Request(`${platform.url}${url.pathname}${url.search}`, request));
    };
  }

  it("sends the token requests and the calls to the internal address", async () => {
    issueServiceTokens();
    allowEverything();
    const sentTo: string[] = [];
    const fetchThere = recordingFetch(sentTo);
    const credentials = createServiceCredentials({
      platformUrl: platform.url,
      internalUrl: INTERNAL_URL,
      serviceSlug: "gateway",
      authentication: { clientSecret: "s3cret ü" },
      fetch: fetchThere,
    });
    const client = createPlatformClient({
      platformUrl: platform.url,
      internalUrl: INTERNAL_URL,
      transport: credentials.exchange(RECEIVED),
      fetch: fetchThere,
    });

    await client.authz.check({ resource: "gateway/server:srv_1", permission: "call" });

    expect(sentTo).toEqual([`${INTERNAL_URL}${TOKEN}`, `${INTERNAL_URL}${EVALUATIONS}`]);
  });

  it("signs the assertion for the token endpoint of the internal address", async () => {
    issueServiceTokens();
    const keys = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, false, [
      "sign",
      "verify",
    ]);
    const credentials = createServiceCredentials({
      platformUrl: platform.url,
      internalUrl: INTERNAL_URL,
      serviceSlug: "gateway",
      authentication: { privateKey: keys.privateKey },
      fetch: recordingFetch([]),
    });

    await credentials.forTenant("01900000-0001-7413-8100-000000000000").credential();

    const assertion = new URLSearchParams(requestsTo(TOKEN)[0]?.body).get("client_assertion") ?? "";
    expect(claimsOf(assertion).aud).toBe(`${INTERNAL_URL}${TOKEN}`);
  });

  it("still sends no credential whose issuer is not a tenant of the platform", async () => {
    const sentTo: string[] = [];
    const client = createPlatformClient({
      platformUrl: platform.url,
      internalUrl: INTERNAL_URL,
      transport: bearerTransport(
        jwt({ iss: "http://attacker.test/", tenantId: "01900000-0001-7413-8100-000000000000" }),
      ),
      fetch: recordingFetch(sentTo),
    });

    const error = await rejectionOf(client.authz.check({ resource: "a:b", permission: "c" }));

    expect(error.code).toBe("unauthenticated");
    expect(sentTo).toEqual([]);
  });

  it("refuses an internal address that is not https", async () => {
    const sentTo: string[] = [];
    const credentials = createServiceCredentials({
      platformUrl: platform.url,
      internalUrl: "http://platform.internal:3000",
      serviceSlug: "gateway",
      authentication: { clientSecret: "s3cret" },
      fetch: recordingFetch(sentTo),
    });

    const credential = await credentials.forTenant("01900000-0001-7413-8100-000000000000").credential();

    expect(credential).toMatchObject({ isOk: false, error: { code: "bad_request" } });
    expect(sentTo).toEqual([]);
  });
});

describe("bearer credential", () => {
  it("sends the credential to its tenant", async () => {
    allowEverything();
    const token = jwt({
      iss: `${platform.url}/`,
      tenantId: "01900000-0001-7413-8100-000000000000",
      aud: "gateway",
    });
    const client = createPlatformClient({ platformUrl: platform.url, transport: bearerTransport(token) });

    await client.authz.check({ resource: "gateway/server:srv_1", permission: "call" });

    expect(requestsTo(EVALUATIONS)[0]?.headers.authorization).toBe(`Bearer ${token}`);
    expect(requestsTo(TOKEN)).toHaveLength(0);
  });

  it("never sends a token to an issuer outside the platform", async () => {
    const token = jwt({ iss: "http://attacker.test/", tenantId: "01900000-0001-7413-8100-000000000000" });
    const client = createPlatformClient({ platformUrl: platform.url, transport: bearerTransport(token) });

    const error = await rejectionOf(client.authz.check({ resource: "a:b", permission: "c" }));

    expect(error.code).toBe("unauthenticated");
    expect(platform.requests).toHaveLength(0);
  });

  it("sends the request to the tenant origin even when the path starts with two slashes", async () => {
    allowEverything();
    const sentTo: string[] = [];
    const client = createPlatformClient({
      platformUrl: `${platform.url}//`,
      transport: bearerTransport(
        jwt({ iss: `${platform.url}/`, tenantId: "01900000-0001-7413-8100-000000000000" }),
      ),
      fetch: (request) => {
        sentTo.push(request.url);
        return fetch(request);
      },
    });

    await rejectionOf(client.authz.check({ resource: "a:b", permission: "c" }));

    expect(sentTo.map((url) => new URL(url).origin)).toEqual([platform.url]);
  });

  it("does not follow redirects", async () => {
    platform.answer(EVALUATIONS, () => ({
      status: 307,
      headers: { location: "http://example.invalid/collect" },
    }));

    const error = await rejectionOf(bearerClient().authz.check({ resource: "a:b", permission: "c" }));

    expect(error).toMatchObject({ code: "unavailable", status: 503 });
    expect(platform.requests).toHaveLength(1);
  });
});

describe("authz", () => {
  it("evaluates the caller's own checks and sends the consistency", async () => {
    platform.answer(EVALUATIONS, () => ({ status: 200, body: evaluations(true) }));

    const allowed = await bearerClient().authz.evaluate({
      checks: [{ resource: "gateway/server:srv_1", permission: "call" }],
      consistency: { kind: "full" },
    });

    expect(allowed).toEqual([true]);
    const [request] = requestsTo(EVALUATIONS);
    expect(request?.headers["fundus-consistency"]).toBe("full");
    expect(JSON.parse(request?.body ?? "")).toEqual({
      data: {
        type: "evaluations",
        attributes: { checks: [{ resource: "gateway/server:srv_1", permission: "call" }] },
      },
    });
  });

  it("lists the resources of a subject through the operation for subjects", async () => {
    platform.answer(SUBJECT_RESOURCES, () => ({
      status: 200,
      body: { data: [{ ...(resourceOf("srv_1") as object), type: "subject-resources" }], links: {} },
    }));

    const ids: string[] = [];
    for await (const id of bearerClient().authz.listResources({
      type: "gateway/server",
      permission: "call",
      subject: "user:01900000-0000-7320-8000-000000000000",
    })) {
      ids.push(id);
    }

    expect(ids).toEqual(["srv_1"]);
    expect(requestsTo(SUBJECT_RESOURCES)[0]?.url.searchParams.get("filter[subject]")).toBe(
      "user:01900000-0000-7320-8000-000000000000",
    );
    expect(requestsTo(RESOURCES)).toHaveLength(0);
  });

  it("evaluates checks about a subject through the operation for subjects, in order", async () => {
    platform.answer(SUBJECT_EVALUATIONS, () => ({
      status: 200,
      body: subjectAnswerOf(evaluations(true, false)),
    }));

    const allowed = await bearerClient().authz.evaluate({
      checks: [
        { resource: "gateway/server:srv_1", permission: "call" },
        {
          resource: "gateway/server:srv_2",
          permission: "call",
          subject: "user:01900000-0000-7320-8000-000000000000",
        },
      ],
      consistency: { kind: "atLeastAsFresh", zedToken: "zed_1" },
    });

    expect(allowed).toEqual([true, false]);
    const [request] = requestsTo(SUBJECT_EVALUATIONS);
    expect(request?.headers["fundus-consistency"]).toBe("at-least-as-fresh=zed_1");
    expect(request?.headers["content-type"]).toBe("application/vnd.api+json");
    expect(JSON.parse(request?.body ?? "")).toEqual({
      data: {
        type: "subject-evaluations",
        attributes: {
          checks: [
            { resource: "gateway/server:srv_1", permission: "call" },
            {
              resource: "gateway/server:srv_2",
              permission: "call",
              subject: "user:01900000-0000-7320-8000-000000000000",
            },
          ],
        },
      },
    });
  });

  it("takes 1 to 500 checks", async () => {
    const check = { resource: "gateway/server:srv_1", permission: "call" };

    expect((await rejectionOf(bearerClient().authz.evaluate({ checks: [] }))).code).toBe("bad_request");
    expect(
      (await rejectionOf(bearerClient().authz.evaluate({ checks: Array.from({ length: 501 }, () => check) })))
        .code,
    ).toBe("bad_request");
    expect(platform.requests).toHaveLength(0);
  });

  it("lists resources over every page", async () => {
    platform.answer(RESOURCES, (request) =>
      request.url.searchParams.get("page[after]") === "c1"
        ? { status: 200, body: { data: [resourceOf("srv_3")], links: { next: null } } }
        : {
            status: 200,
            body: {
              data: [resourceOf("srv_1"), resourceOf("srv_2")],
              links: { next: `${RESOURCES}?page%5Bsize%5D=2&page%5Bafter%5D=c1` },
            },
          },
    );

    const ids: string[] = [];
    for await (const id of bearerClient().authz.listResources({
      type: "gateway/server",
      permission: "call",
      pageSize: 2,
      consistency: { kind: "full" },
    })) {
      ids.push(id);
    }

    expect(ids).toEqual(["srv_1", "srv_2", "srv_3"]);
    const [first, second] = requestsTo(RESOURCES);
    expect(Object.fromEntries(first?.url.searchParams ?? [])).toEqual({
      "filter[type]": "gateway/server",
      "filter[permission]": "call",
      "page[size]": "2",
    });
    expect(first?.headers["fundus-consistency"]).toBe("full");
    expect(second?.url.searchParams.get("page[after]")).toBe("c1");
  });

  it("lists relationships with a filter", async () => {
    const relationship = {
      resource: "gateway/server:srv_1",
      relation: "owner",
      subject: "user:01900000-0000-7310-8000-000000000000",
    };
    platform.answer(RELATIONSHIPS, () => ({
      status: 200,
      body: {
        data: [
          {
            type: "relationships",
            id: "gateway/server:srv_1#owner@user:01900000-0000-7310-8000-000000000000",
            attributes: relationship,
          },
        ],
        links: {},
      },
    }));

    const relationships = [];
    for await (const found of bearerClient().authz.listRelationships({
      resourceType: "gateway/server",
      relation: "owner",
    })) {
      relationships.push(found);
    }

    expect(relationships).toEqual([relationship]);
    expect(Object.fromEntries(requestsTo(RELATIONSHIPS)[0]?.url.searchParams ?? [])).toEqual({
      "filter[resourceType]": "gateway/server",
      "filter[relation]": "owner",
    });
  });

  it("returns the ZedToken of relationship writes and deletes", async () => {
    platform.answer(RELATIONSHIP_UPDATES, () => ({
      status: 201,
      headers: { "fundus-zedtoken": "zed_write" },
      body: { data: { type: "relationship-updates", id: "01900000-001b-7310-8000-000000000000" } },
    }));
    platform.answer(RELATIONSHIPS, () => ({ status: 204, headers: { "fundus-zedtoken": "zed_delete" } }));
    const update = {
      operation: "touch" as const,
      relationship: {
        resource: "gateway/server:srv_1",
        relation: "owner",
        subject: "user:01900000-0000-7310-8000-000000000000",
      },
    };

    const written = await bearerClient().authz.updateRelationships({
      updates: [update],
      idempotencyKey: "msg_1",
    });
    const deleted = await bearerClient().authz.deleteRelationships({
      resourceType: "gateway/server",
      resourceId: "srv_1",
    });

    expect(written).toEqual({ zedToken: "zed_write" });
    expect(deleted).toEqual({ zedToken: "zed_delete" });
    const [post] = requestsTo(RELATIONSHIP_UPDATES);
    const [remove] = requestsTo(RELATIONSHIPS);
    expect(post?.method).toBe("POST");
    expect(post?.headers["idempotency-key"]).toBe("msg_1");
    expect(JSON.parse(post?.body ?? "")).toEqual({
      data: { type: "relationship-updates", attributes: { updates: [update] } },
    });
    expect(remove?.method).toBe("DELETE");
    expect(Object.fromEntries(remove?.url.searchParams ?? [])).toEqual({
      "filter[resourceType]": "gateway/server",
      "filter[resourceId]": "srv_1",
    });
  });

  it("maps JSON:API errors to FundusError", async () => {
    platform.answer(SUBJECT_EVALUATIONS, () => ({
      status: 403,
      body: {
        errors: [
          {
            status: "403",
            code: "permission_missing",
            title: "Forbidden",
            detail: "platform.check_access is needed.",
          },
        ],
      },
    }));

    const error = await rejectionOf(
      bearerClient().authz.check({
        resource: "gateway/server:srv_1",
        permission: "call",
        subject: "user:01900000-0000-7320-8000-000000000000",
      }),
    );

    expect(error).toMatchObject({
      code: "permission_missing",
      status: 403,
      message: "platform.check_access is needed.",
      details: { errors: [{ code: "permission_missing", detail: "platform.check_access is needed." }] },
    });
  });

  it("maps a rate limit with Retry-After", async () => {
    platform.answer(EVALUATIONS, () => ({ status: 429, headers: { "retry-after": "7" } }));

    const error = await rejectionOf(bearerClient().authz.check({ resource: "a:b", permission: "c" }));

    expect(error).toMatchObject({ code: "rate_limited", status: 429, details: { retryAfter: 7 } });
  });

  it("maps a success answer that is not JSON to FundusError", async () => {
    platform.answer(EVALUATIONS, () => ({
      status: 200,
      body: "<html>proxy</html>",
      headers: { "content-type": "text/html" },
    }));

    const error = await rejectionOf(bearerClient().authz.check({ resource: "a:b", permission: "c" }));

    expect(error).toMatchObject({ code: "internal", status: 502 });
  });

  it("fails with unavailable when the platform cannot be reached", async () => {
    const unreachable = `http://127.0.0.1:1`;
    const offline = createPlatformClient({
      platformUrl: unreachable,
      transport: bearerTransport(
        jwt({ iss: `${unreachable}/`, tenantId: "01900000-0001-7413-8100-000000000000" }),
      ),
    });

    const error = await rejectionOf(offline.authz.check({ resource: "a:b", permission: "c" }));

    expect(error).toMatchObject({ code: "unavailable", status: 503 });
  });
});

describe("events", () => {
  /** An outbox event of tenant `01900000-0001-7413-8100-000000000000`, whose actor carries more than the envelope holds. */
  const event: IDeliverableEvent = {
    id: "01900000-000c-7310-8000-000000000000",
    type: "gateway.virtual_server.created",
    tenantId: "01900000-0001-7413-8100-000000000000",
    occurredAt: "2026-12-01T10:00:00.000Z",
    actor: {
      type: "user",
      id: "01900000-0000-7310-8000-000000000000",
      displayName: "Ada",
    } as IDeliverableEvent["actor"],
    data: { virtualServerId: "vsv_1" },
  };

  it("delivers an event as a JSON:API document", async () => {
    platform.answer(EVENTS, () => ({
      status: 201,
      body: { data: { type: "events", id: event.id, attributes: {} } },
    }));

    expect(
      await productClient().events.publish(
        { ...event, audience: [{ kind: "tenant" }] },
        { idempotencyKey: "01900000-0000-7000-8000-00000000000a" },
      ),
    ).toEqual({ status: "created", id: event.id });

    const [request] = requestsTo(EVENTS);
    expect(request?.headers["content-type"]).toBe("application/vnd.api+json");
    expect(request?.headers["idempotency-key"]).toBe("01900000-0000-7000-8000-00000000000a");
    expect(bearerClaims(request)).toMatchObject({
      tenantId: "01900000-0001-7413-8100-000000000000",
      sub: "gateway",
    });
    expect(JSON.parse(request?.body ?? "")).toEqual({
      data: {
        type: "events",
        attributes: {
          type: "gateway.virtual_server.created",
          actor: { type: "user", id: "01900000-0000-7310-8000-000000000000" },
          occurredAt: event.occurredAt,
          data: { virtualServerId: "vsv_1" },
          audience: [{ kind: "tenant" }],
        },
      },
    });
  });

  it("sends who acted for the actor", async () => {
    platform.answer(EVENTS, () => ({
      status: 201,
      body: { data: { type: "events", id: event.id, attributes: {} } },
    }));
    const actor = {
      type: "service_account" as const,
      id: "01900000-0004-7310-8000-000000000000",
      act: { sub: "01900000-0000-7310-8000-000000000000" },
    };

    await productClient().events.publish({ ...event, actor });

    const [request] = requestsTo(EVENTS);
    expect(JSON.parse(request?.body ?? "").data.attributes.actor).toEqual(actor);
  });

  it("sends the trace of the publishing span in the body and the caller's active span as traceparent", async () => {
    platform.answer(EVENTS, () => ({
      status: 201,
      body: { data: { type: "events", id: event.id, attributes: {} } },
    }));
    issueCredentials();
    let active = "00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01";
    const client = createPlatformClient({
      platformUrl: platform.url,
      transport: serviceCredentials().forTenant("01900000-0001-7413-8100-000000000000"),
      traceparent: () => active,
    });
    const published = "00-4bf92f3577b34da6a3ce929d0e0e4736-b7ad6b7169203331-01";

    await client.events.publish({ ...event, traceparent: published });
    active = "00-4bf92f3577b34da6a3ce929d0e0e4736-53995c3f42cd8ad8-01";
    await client.events.publish(event);

    const [first, second] = requestsTo(EVENTS);
    expect(first?.headers["traceparent"]).toBe("00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01");
    expect(JSON.parse(first?.body ?? "").data.attributes.traceparent).toBe(published);
    expect(second?.headers["traceparent"]).toBe(active);
    expect(JSON.parse(second?.body ?? "").data.attributes).not.toHaveProperty("traceparent");
  });

  it("recognises a retried delivery", async () => {
    platform.answer(EVENTS, () => ({
      status: 200,
      body: { data: { type: "events", id: event.id, attributes: {} } },
    }));

    expect(await productClient().events.publish(event)).toEqual({ status: "alreadyAccepted", id: event.id });
    expect(requestsTo(EVENTS)[0]?.headers["idempotency-key"]).toBe(event.id);
  });

  it("does not count an answer without the event as delivered", async () => {
    platform.answer(EVENTS, () => ({ status: 204 }));

    expect(await rejectionOf(productClient().events.publish(event))).toMatchObject({
      code: "internal",
      status: 502,
    });
  });

  it("never delivers with a credential of another tenant, also on the retry", async () => {
    platform.answer(EVENTS, () => ({ status: 401 }));
    const credentials: IPlatformCredential[] = [
      "01900000-0001-7413-8100-000000000000",
      "01900000-0001-7423-8200-000000000000",
    ].map((tenantId) => ({
      token: jwt({ iss: `${platform.url}/`, tenantId }),
      issuer: `${platform.url}/`,
      tenantId,
    }));
    const client = createPlatformClient({
      platformUrl: platform.url,
      transport: { credential: async () => ok(credentials.shift() ?? credentials[0]!), renew: () => {} },
    });

    expect((await rejectionOf(client.events.publish(event))).code).toBe("forbidden");
    expect(requestsTo(EVENTS).map((request) => bearerClaims(request).tenantId)).toEqual([
      "01900000-0001-7413-8100-000000000000",
    ]);
  });

  it("refuses an event of another tenant before sending it", async () => {
    const error = await rejectionOf(
      productClient().events.publish({ ...event, tenantId: "01900000-0001-7423-8200-000000000000" }),
    );

    expect(error.code).toBe("forbidden");
    expect(requestsTo(EVENTS)).toHaveLength(0);
  });

  it("maps a conflicting redelivery to FundusError", async () => {
    platform.answer(EVENTS, () => ({
      status: 409,
      body: { errors: [{ status: "409", code: "conflict", title: "Conflict", detail: "Other content." }] },
    }));

    expect(await rejectionOf(productClient().events.publish(event))).toMatchObject({
      code: "conflict",
      status: 409,
    });
  });
});

/** A JSON:API resource object. */
function resource(
  type: string,
  id: string,
  attributes: Record<string, unknown> = {},
): Record<string, unknown> {
  return { type, id, attributes, links: { self: `${ORGANIZATION}/${type}/${id}` } };
}

/** Collects an async iterable. */
async function collect<TItem>(items: AsyncIterable<TItem>): Promise<TItem[]> {
  const collected: TItem[] = [];
  for await (const item of items) collected.push(item);
  return collected;
}

describe("organization resources", () => {
  it("lists users over every page with filters, sort and the JSON:API media type", async () => {
    platform.answer(`${ORGANIZATION}/users`, (request) =>
      request.url.searchParams.get("page[after]") === "c2"
        ? {
            status: 200,
            body: {
              data: [resource("users", "01900000-0000-7330-8000-000000000000")],
              links: { next: null },
            },
          }
        : {
            status: 200,
            body: {
              data: [
                resource("users", "01900000-0000-7310-8000-000000000000", {
                  displayName: "Ada",
                  status: "active",
                }),
                resource("users", "01900000-0000-7320-8000-000000000000"),
              ],
              links: { next: `${ORGANIZATION}/users?page%5Bafter%5D=c2&page%5Bsize%5D=2` },
            },
          },
    );

    const users = await collect(
      bearerClient().users.list({
        filter: {
          status: ["active", "deactivated"],
          search: "ad",
          managedBy: [null, "01900000-0015-7310-8000-000000000000"],
        },
        sort: "-createdAt",
        pageSize: 2,
      }),
    );

    expect(users).toEqual([
      { id: "01900000-0000-7310-8000-000000000000", displayName: "Ada", status: "active" },
      { id: "01900000-0000-7320-8000-000000000000" },
      { id: "01900000-0000-7330-8000-000000000000" },
    ]);
    const [first, second] = requestsTo(`${ORGANIZATION}/users`);
    expect(Object.fromEntries(first?.url.searchParams ?? [])).toEqual({
      "filter[status]": "active,deactivated",
      "filter[search]": "ad",
      "filter[managedBy]": "null,01900000-0015-7310-8000-000000000000",
      sort: "-createdAt",
      "page[size]": "2",
    });
    expect(second?.url.searchParams.get("page[after]")).toBe("c2");
    expect(first?.headers.accept).toBe("application/vnd.api+json");
    expect(bearerClaims(first)).toMatchObject({ tenantId: "01900000-0001-7413-8100-000000000000" });
  });

  it("reads one page and the cursor of the next", async () => {
    platform.answer(`${ORGANIZATION}/teams`, () => ({
      status: 200,
      body: {
        data: [resource("teams", "01900000-0003-7310-8000-000000000000", { name: "Platform" })],
        links: { next: "?page[after]=c9" },
      },
    }));

    const page = await bearerClient().teams.page({ after: "c1" });

    expect(page).toEqual({
      items: [{ id: "01900000-0003-7310-8000-000000000000", name: "Platform" }],
      after: "c9",
    });
    expect(requestsTo(`${ORGANIZATION}/teams`)[0]?.url.searchParams.get("page[after]")).toBe("c1");
  });

  it("gets one resource of every kind by its id", async () => {
    const kinds = [
      ["users", "01900000-0000-7310-8000-000000000000", "displayName"],
      ["teams", "01900000-0003-7310-8000-000000000000", "name"],
      ["service-accounts", "01900000-0004-7310-8000-000000000000", "name"],
      ["applications", "01900000-0011-7310-8000-000000000000", "clientName"],
      ["permissions", "gateway.use", "name"],
      ["roles", "01900000-0002-7310-8000-000000000000", "name"],
    ] as const;
    for (const [type, id, attribute] of kinds) {
      platform.answer(`${ORGANIZATION}/${type}/${id}`, () => ({
        status: 200,
        body: { data: resource(type, id, { [attribute]: type, unknown: "dropped" }) },
      }));
    }
    const client = bearerClient();

    const read = await Promise.all([
      client.users.get("01900000-0000-7310-8000-000000000000"),
      client.teams.get("01900000-0003-7310-8000-000000000000"),
      client.serviceAccounts.get("01900000-0004-7310-8000-000000000000"),
      client.applications.get("01900000-0011-7310-8000-000000000000"),
      client.permissions.get("gateway.use"),
      client.roles.get("01900000-0002-7310-8000-000000000000"),
    ]);

    expect(read).toEqual(kinds.map(([type, id, attribute]) => ({ id, [attribute]: type })));
  });

  it("gives a team its parent and its counts, and a role its permissions and assignees", async () => {
    const counts = { members: 2, subteams: 1, roles: 1, permissions: 3 };
    const assigneeCounts = { users: 1, teams: 2, serviceAccounts: 0 };
    platform.answer(`${ORGANIZATION}/teams`, () => ({
      status: 200,
      body: {
        data: [
          {
            ...resource("teams", "01900000-0003-7310-8000-000000000000", { name: "Platform", counts }),
            relationships: { parent: { data: null } },
          },
          {
            ...resource("teams", "01900000-0003-7320-8000-000000000000", { name: "Web" }),
            relationships: {
              parent: { data: { type: "teams", id: "01900000-0003-7310-8000-000000000000" } },
            },
          },
        ],
      },
    }));
    platform.answer(`${ORGANIZATION}/roles`, () => ({
      status: 200,
      body: {
        data: [
          {
            ...resource("roles", "01900000-0002-7310-8000-000000000000", { name: "Auditor", assigneeCounts }),
            relationships: { permissions: { data: [{ type: "permissions", id: "gateway.use" }] } },
          },
        ],
      },
    }));
    const client = bearerClient();

    expect(await collect(client.teams.list({ filter: { nameOrMember: "plat" } }))).toEqual([
      { id: "01900000-0003-7310-8000-000000000000", name: "Platform", counts, parentId: null },
      {
        id: "01900000-0003-7320-8000-000000000000",
        name: "Web",
        parentId: "01900000-0003-7310-8000-000000000000",
      },
    ]);
    expect(requestsTo(`${ORGANIZATION}/teams`)[0]?.url.searchParams.get("filter[nameOrMember]")).toBe("plat");
    expect(await collect(client.roles.list())).toEqual([
      {
        id: "01900000-0002-7310-8000-000000000000",
        name: "Auditor",
        assigneeCounts,
        permissionIds: ["gateway.use"],
      },
    ]);
  });

  it("gives a member of a team its access, and refuses a malformed one", async () => {
    const access = {
      roles: [
        {
          id: "01900000-0002-7310-8000-000000000000",
          isDirect: false,
          teamIds: ["01900000-0003-7310-8000-000000000000"],
        },
      ],
      permissionIds: ["gateway.use"],
    };
    platform.answer(
      `${ORGANIZATION}/teams/01900000-0003-7310-8000-000000000000/relationships/members`,
      () => ({
        status: 200,
        body: { data: [{ type: "users", id: "01900000-0000-7310-8000-000000000000", meta: { access } }] },
      }),
    );
    platform.answer(
      `${ORGANIZATION}/teams/01900000-0003-7320-8000-000000000000/relationships/members`,
      () => ({
        status: 200,
        body: {
          data: [
            {
              type: "users",
              id: "01900000-0000-7310-8000-000000000000",
              meta: { access: { roles: "none" } },
            },
          ],
        },
      }),
    );
    const client = bearerClient();

    expect(await collect(client.teams.members("01900000-0003-7310-8000-000000000000"))).toEqual([
      { type: "users", id: "01900000-0000-7310-8000-000000000000", access },
    ]);
    expect(
      await rejectionOf(collect(client.teams.members("01900000-0003-7320-8000-000000000000"))),
    ).toMatchObject({ status: 502 });
  });

  it("lists service accounts, applications, permissions and roles", async () => {
    for (const type of ["service-accounts", "applications", "permissions", "roles"]) {
      platform.answer(`${ORGANIZATION}/${type}`, () => ({
        status: 200,
        body: { data: [resource(type, `${type}_1`)] },
      }));
    }
    const client = bearerClient();

    const lists = await Promise.all([
      collect(client.serviceAccounts.list({ filter: { owner: ["01900000-0000-7310-8000-000000000000"] } })),
      collect(client.applications.list({ filter: { status: ["active"] } })),
      collect(client.permissions.list({ filter: { namespace: ["gateway"] } })),
      collect(client.roles.list({ filter: { builtIn: ["none"], permission: ["gateway.use"] } })),
    ]);

    expect(lists.map((items) => items.map((item) => item.id))).toEqual([
      ["service-accounts_1"],
      ["applications_1"],
      ["permissions_1"],
      ["roles_1"],
    ]);
    expect(requestsTo(`${ORGANIZATION}/roles`)[0]?.url.searchParams.get("filter[builtIn]")).toBe("none");
  });

  it("lists the members of a team and the assignees of roles and permissions", async () => {
    platform.answer(
      `${ORGANIZATION}/teams/01900000-0003-7310-8000-000000000000/relationships/members`,
      () => ({
        status: 200,
        body: {
          data: [
            { type: "users", id: "01900000-0000-7310-8000-000000000000" },
            { type: "service-accounts", id: "01900000-0004-7310-8000-000000000000" },
          ],
        },
      }),
    );
    platform.answer(
      `${ORGANIZATION}/roles/01900000-0002-7310-8000-000000000000/relationships/assignees`,
      () => ({
        status: 200,
        body: {
          data: [
            {
              type: "teams",
              id: "01900000-0003-7310-8000-000000000000",
              meta: { shouldIncludeSubteams: true, assignedAt: "2026-12-01T00:00:00Z" },
            },
          ],
        },
      }),
    );
    platform.answer(`${ORGANIZATION}/permissions/gateway.use/relationships/assignees`, () => ({
      status: 200,
      body: { data: [{ type: "users", id: "01900000-0000-7320-8000-000000000000" }] },
    }));
    const client = bearerClient();

    expect(await collect(client.teams.members("01900000-0003-7310-8000-000000000000"))).toEqual([
      { type: "users", id: "01900000-0000-7310-8000-000000000000" },
      { type: "service-accounts", id: "01900000-0004-7310-8000-000000000000" },
    ]);
    expect(await collect(client.roles.assignees("01900000-0002-7310-8000-000000000000"))).toEqual([
      {
        type: "teams",
        id: "01900000-0003-7310-8000-000000000000",
        shouldIncludeSubteams: true,
        assignedAt: "2026-12-01T00:00:00Z",
      },
    ]);
    expect((await client.permissions.assigneesPage("gateway.use", { pageSize: 10 })).items).toEqual([
      { type: "users", id: "01900000-0000-7320-8000-000000000000", shouldIncludeSubteams: false },
    ]);
  });

  it("refuses an empty id and filter values that would change the filter", async () => {
    const client = bearerClient();

    expect((await rejectionOf(client.users.get(""))).code).toBe("bad_request");
    expect((await rejectionOf(client.users.page({ filter: { email: ["a@x.test,b@x.test"] } }))).code).toBe(
      "bad_request",
    );
    expect((await rejectionOf(client.teams.page({ filter: { id: [] } }))).code).toBe("bad_request");
    expect((await rejectionOf(client.roles.assigneesPage(""))).code).toBe("bad_request");
    expect(platform.requests).toHaveLength(0);
  });

  it("refuses a resource of another type and maps errors to FundusError", async () => {
    platform.answer(`${ORGANIZATION}/users/01900000-0000-7310-8000-000000000000`, () => ({
      status: 200,
      body: { data: resource("teams", "01900000-0000-7310-8000-000000000000") },
    }));
    platform.answer(`${ORGANIZATION}/applications/01900000-0011-7310-8000-000000000000`, () => ({
      status: 404,
      body: {
        errors: [{ status: "404", code: "not_found", detail: "No such application." }],
      },
    }));
    const client = bearerClient();

    expect(await rejectionOf(client.users.get("01900000-0000-7310-8000-000000000000"))).toMatchObject({
      code: "internal",
      status: 502,
    });
    expect(await rejectionOf(client.applications.get("01900000-0011-7310-8000-000000000000"))).toMatchObject({
      code: "not_found",
      status: 404,
    });
  });
});

describe("organization answers and inputs", () => {
  it("refuses ids that would change the route and blank filter values", async () => {
    const client = bearerClient();

    for (const id of [
      ".",
      "..",
      "01900000-0000-7310-8000-000000000000/x",
      "01900000-0000-7310-8000-000000000000?x",
      " 01900000-0000-7310-8000-000000000000",
    ]) {
      expect((await rejectionOf(client.users.get(id))).code).toBe("bad_request");
    }
    expect((await rejectionOf(client.permissions.get("../x"))).code).toBe("bad_request");
    expect((await rejectionOf(client.teams.page({ filter: { id: [" "] } }))).code).toBe("bad_request");
    expect((await rejectionOf(client.users.page({ filter: { search: "  " } }))).code).toBe("bad_request");
    const withHole: string[] = ["01900000-0000-7310-8000-000000000000"];
    withHole[2] = "01900000-0000-7320-8000-000000000000";
    expect((await rejectionOf(client.users.page({ filter: { id: withHole } }))).code).toBe("bad_request");
    expect(
      (await rejectionOf(client.users.page({ filter: { "id]=x&filter[status": ["a"] } as never }))).code,
    ).toBe("bad_request");
    expect(platform.requests).toHaveLength(0);
  });

  it("refuses a resource whose attributes do not match its schema", async () => {
    platform.answer(`${ORGANIZATION}/users/01900000-0000-7310-8000-000000000000`, () => ({
      status: 200,
      body: { data: resource("users", "01900000-0000-7310-8000-000000000000", { locale: "fr" }) },
    }));

    expect(await rejectionOf(bearerClient().users.get("01900000-0000-7310-8000-000000000000"))).toMatchObject(
      { code: "internal", status: 502 },
    );
  });

  it("refuses a resource without attributes and malformed next links", async () => {
    platform.answer(`${ORGANIZATION}/users/01900000-0000-7310-8000-000000000000`, () => ({
      status: 200,
      body: { data: { type: "users", id: "01900000-0000-7310-8000-000000000000" } },
    }));
    platform.answer(`${ORGANIZATION}/teams`, (request) => ({
      status: 200,
      body: {
        data: [],
        links: {
          next:
            { no: "http://[", twice: "?page[after]=a&page[after]=b" }[
              request.url.searchParams.get("filter[search]") ?? ""
            ] ?? "/teams?page[size]=5",
        },
      },
    }));
    const client = bearerClient();

    expect(await rejectionOf(client.users.get("01900000-0000-7310-8000-000000000000"))).toMatchObject({
      code: "internal",
      status: 502,
    });
    expect(await rejectionOf(client.teams.page({ filter: { search: "no" } }))).toMatchObject({ status: 502 });
    expect(await rejectionOf(client.teams.page())).toMatchObject({ status: 502 });
    expect(await rejectionOf(client.teams.page({ filter: { search: "twice" } }))).toMatchObject({
      status: 502,
    });
    expect(await rejectionOf(client.teams.page({ filter: { search: "twice" } }))).toMatchObject({
      status: 502,
    });
  });

  it("stops a list whose cursors go round in a cycle", async () => {
    platform.answer(`${ORGANIZATION}/roles`, (request) => ({
      status: 200,
      body: {
        data: [resource("roles", "01900000-0002-7310-8000-000000000000")],
        links: { next: `?page[after]=${request.url.searchParams.get("page[after]") === "c1" ? "c2" : "c1"}` },
      },
    }));

    const error = await rejectionOf(collect(bearerClient().roles.list()));

    expect(error).toMatchObject({ code: "internal", status: 502 });
    expect(requestsTo(`${ORGANIZATION}/roles`)).toHaveLength(3);
  });
});

describe("service account management", () => {
  const ACCOUNTS = `${ORGANIZATION}/service-accounts`;
  const ACCOUNT = `${ACCOUNTS}/01900000-0004-7310-8000-000000000000`;
  /** The account as the platform keeps it, with its owner linked. */
  const attributes = { name: "ci", status: "active", updatedAt: "2026-12-01T10:00:00Z" };
  const stored = {
    ...resource("service-accounts", "01900000-0004-7310-8000-000000000000", attributes),
    relationships: { owner: { data: { type: "users", id: "01900000-0000-7310-8000-000000000000" } } },
  };
  /** The account as the client read it. */
  const read = {
    id: "01900000-0004-7310-8000-000000000000",
    name: "ci",
    status: "active",
    updatedAt: "2026-12-01T10:00:00Z",
    ownerId: "01900000-0000-7310-8000-000000000000",
  } as const;

  it("creates an account with its owner as JSON:API and reads the owner back", async () => {
    platform.answer(ACCOUNTS, () => ({ status: 201, body: { data: stored } }));

    const created = await bearerClient().serviceAccounts.create({
      name: "ci",
      ownerId: "01900000-0000-7310-8000-000000000000",
      expiresAt: "2027-01-01T00:00:00Z",
      idempotencyKey: "create-ci-1",
    });

    expect(created).toEqual(read);
    const [request] = requestsTo(ACCOUNTS);
    expect(request?.method).toBe("POST");
    expect(request?.headers["idempotency-key"]).toBe("create-ci-1");
    expect(request?.headers["content-type"]).toBe("application/vnd.api+json");
    expect(JSON.parse(request?.body ?? "")).toEqual({
      data: {
        type: "service-accounts",
        attributes: { name: "ci", expiresAt: "2027-01-01T00:00:00Z" },
        relationships: { owner: { data: { type: "users", id: "01900000-0000-7310-8000-000000000000" } } },
      },
    });
  });

  it("updates and deletes with the ETag of the account as the caller read it", async () => {
    platform.answer(ACCOUNT, (request) =>
      request.method === "GET"
        ? { status: 200, body: { data: stored }, headers: { etag: '"v1"' } }
        : request.method === "PATCH"
          ? {
              status: 200,
              body: { data: { ...stored, attributes: { ...attributes, status: "suspended" } } },
            }
          : { status: 204 },
    );
    const client = bearerClient();

    const suspended = await client.serviceAccounts.update({
      serviceAccount: read,
      changes: { status: "suspended" },
    });
    await client.serviceAccounts.delete(read);

    expect(suspended.status).toBe("suspended");
    const [, patch, , remove] = requestsTo(ACCOUNT);
    expect(patch?.method).toBe("PATCH");
    expect(patch?.headers["if-match"]).toBe('"v1"');
    expect(JSON.parse(patch?.body ?? "")).toEqual({
      data: {
        type: "service-accounts",
        id: "01900000-0004-7310-8000-000000000000",
        attributes: { status: "suspended" },
      },
    });
    expect(remove?.method).toBe("DELETE");
    expect(remove?.headers["if-match"]).toBe('"v1"');
  });

  it("refuses to overwrite an account that changed since it was read", async () => {
    platform.answer(ACCOUNT, () => ({
      status: 200,
      body: { data: { ...stored, attributes: { ...attributes, updatedAt: "2026-12-01T11:00:00Z" } } },
      headers: { etag: '"v2"' },
    }));
    const client = bearerClient();

    expect(
      await rejectionOf(client.serviceAccounts.update({ serviceAccount: read, changes: { name: "deploy" } })),
    ).toMatchObject({ code: "precondition_failed", status: 412 });
    expect(await rejectionOf(client.serviceAccounts.delete(read))).toMatchObject({ status: 412 });
    expect(requestsTo(ACCOUNT).map((request) => request.method)).toEqual(["GET", "GET"]);
  });

  it("refuses an account that changed within the same updatedAt, such as by expiring", async () => {
    platform.answer(ACCOUNT, () => ({
      status: 200,
      body: { data: { ...stored, attributes: { ...attributes, status: "suspended" } } },
      headers: { etag: '"v2"' },
    }));

    expect(await rejectionOf(bearerClient().serviceAccounts.delete(read))).toMatchObject({
      code: "precondition_failed",
      status: 412,
    });
    expect(requestsTo(ACCOUNT).map((request) => request.method)).toEqual(["GET"]);
  });

  it("lists, creates and revokes credentials and returns the secret once", async () => {
    platform.answer(`${ACCOUNT}/service-account-credentials`, (request) =>
      request.method === "POST"
        ? {
            status: 201,
            body: {
              data: resource("service-account-credentials", "01900000-001d-7310-8000-000000000000", {
                name: "deploy",
              }),
              meta: { credential: "fcs_secret" },
            },
          }
        : {
            status: 200,
            body: {
              data: [
                resource("service-account-credentials", "01900000-001d-7310-8000-000000000000", {
                  name: "deploy",
                  lastUsedAt: null,
                }),
              ],
            },
          },
    );
    platform.answer(`${ACCOUNT}/service-account-credentials/01900000-001d-7310-8000-000000000000`, () => ({
      status: 204,
    }));
    const credentials = bearerClient().serviceAccounts.credentials;

    const created = await credentials.create({
      serviceAccountId: "01900000-0004-7310-8000-000000000000",
      name: "deploy",
    });
    const listed = await collect(credentials.list("01900000-0004-7310-8000-000000000000"));
    await credentials.revoke({
      serviceAccountId: "01900000-0004-7310-8000-000000000000",
      credentialId: "01900000-001d-7310-8000-000000000000",
    });

    expect(created).toEqual({
      credential: { id: "01900000-001d-7310-8000-000000000000", name: "deploy" },
      secret: "fcs_secret",
    });
    expect(listed).toEqual([
      { id: "01900000-001d-7310-8000-000000000000", name: "deploy", lastUsedAt: null },
    ]);
    expect(JSON.parse(requestsTo(`${ACCOUNT}/service-account-credentials`)[0]?.body ?? "")).toEqual({
      data: { type: "service-account-credentials", attributes: { kind: "secret", name: "deploy" } },
    });
    expect(
      requestsTo(`${ACCOUNT}/service-account-credentials/01900000-001d-7310-8000-000000000000`)[0]?.method,
    ).toBe("DELETE");
  });

  it("refuses a created client secret without its secret", async () => {
    platform.answer(`${ACCOUNT}/service-account-credentials`, () => ({
      status: 201,
      body: {
        data: resource("service-account-credentials", "01900000-001d-7310-8000-000000000000", {
          name: "deploy",
        }),
      },
    }));

    expect(
      await rejectionOf(
        bearerClient().serviceAccounts.credentials.create({
          serviceAccountId: "01900000-0004-7310-8000-000000000000",
          name: "x",
        }),
      ),
    ).toMatchObject({ code: "internal", status: 502 });
  });

  it("reads, gives and takes away roles and permissions", async () => {
    platform.answer(`${ACCOUNT}/relationships/roles`, (request) =>
      request.method === "GET"
        ? {
            status: 200,
            body: {
              data: [
                {
                  type: "roles",
                  id: "01900000-0002-7310-8000-000000000000",
                  meta: { assignedAt: "2026-12-01T10:00:00Z" },
                },
              ],
            },
          }
        : { status: 204 },
    );
    platform.answer(`${ACCOUNT}/relationships/permissions`, (request) =>
      request.method === "GET"
        ? { status: 200, body: { data: [{ type: "permissions", id: "gateway.use" }] } }
        : { status: 204 },
    );
    const accounts = bearerClient().serviceAccounts;

    expect(await accounts.roles("01900000-0004-7310-8000-000000000000")).toEqual([
      { id: "01900000-0002-7310-8000-000000000000", assignedAt: "2026-12-01T10:00:00Z" },
    ]);
    expect(await accounts.permissions("01900000-0004-7310-8000-000000000000")).toEqual([
      { id: "gateway.use" },
    ]);
    await accounts.addRoles({
      serviceAccountId: "01900000-0004-7310-8000-000000000000",
      ids: ["01900000-0002-7320-8000-000000000000"],
    });
    await accounts.removePermissions({
      serviceAccountId: "01900000-0004-7310-8000-000000000000",
      ids: ["gateway.use"],
    });

    const [, addRoles] = requestsTo(`${ACCOUNT}/relationships/roles`);
    expect(addRoles?.method).toBe("POST");
    expect(JSON.parse(addRoles?.body ?? "")).toEqual({
      data: [{ type: "roles", id: "01900000-0002-7320-8000-000000000000" }],
    });
    const [, removePermissions] = requestsTo(`${ACCOUNT}/relationships/permissions`);
    expect(removePermissions?.method).toBe("DELETE");
    expect(JSON.parse(removePermissions?.body ?? "")).toEqual({
      data: [{ type: "permissions", id: "gateway.use" }],
    });
  });

  it("reads the roles of an account over every page", async () => {
    platform.answer(`${ACCOUNT}/relationships/roles`, (request) =>
      request.url.searchParams.get("page[after]") === "c1"
        ? {
            status: 200,
            body: {
              data: [{ type: "roles", id: "01900000-0002-7320-8000-000000000000" }],
              links: { next: null },
            },
          }
        : {
            status: 200,
            body: {
              data: [{ type: "roles", id: "01900000-0002-7310-8000-000000000000" }],
              links: { next: `${ACCOUNT}/relationships/roles?page%5Bsize%5D=1&page%5Bafter%5D=c1` },
            },
          },
    );
    const accounts = bearerClient().serviceAccounts;

    expect(await accounts.roles("01900000-0004-7310-8000-000000000000", { pageSize: 1 })).toEqual([
      { id: "01900000-0002-7310-8000-000000000000" },
      { id: "01900000-0002-7320-8000-000000000000" },
    ]);
    const page = await accounts.rolesPage("01900000-0004-7310-8000-000000000000", { pageSize: 1 });
    expect(page.items).toEqual([{ id: "01900000-0002-7310-8000-000000000000" }]);
    expect(page.after).toBe("c1");
  });

  it("refuses empty or malformed ids before anything is sent", async () => {
    const accounts = bearerClient().serviceAccounts;

    expect(
      (
        await rejectionOf(
          accounts.addRoles({ serviceAccountId: "01900000-0004-7310-8000-000000000000", ids: [] }),
        )
      ).code,
    ).toBe("bad_request");
    expect(
      (
        await rejectionOf(
          accounts.addPermissions({
            serviceAccountId: "01900000-0004-7310-8000-000000000000",
            ids: ["../x"],
          }),
        )
      ).code,
    ).toBe("bad_request");
    expect(
      (
        await rejectionOf(
          accounts.credentials.revoke({
            serviceAccountId: "01900000-0004-7310-8000-000000000000",
            credentialId: "../x",
          }),
        )
      ).code,
    ).toBe("bad_request");
    expect((await rejectionOf(accounts.create({ name: "ci", ownerId: "../x" }))).code).toBe("bad_request");
    expect(platform.requests).toHaveLength(0);
  });
});

/** A client of a module whose `fetch` adds the session and records the requests. */
function moduleClient(): { client: ReturnType<typeof createPlatformClient>; sent: Request[] } {
  const sent: Request[] = [];
  const client = createPlatformClient({
    platformUrl: platform.url,
    transport: moduleFetch((request) => {
      sent.push(request);
      const withSession = new Request(request, {
        headers: { ...Object.fromEntries(request.headers), cookie: "session=s" },
      });
      return fetch(withSession);
    }),
  });
  return { client, sent };
}

const WEBHOOKS = "/api/platform/v1/webhook";

/** A delivery resource of the stub, linked to its subscription. */
function delivery(id: string, attributes: Record<string, unknown>, redeliveryOf: string | null = null) {
  return {
    type: "webhook-deliveries",
    id,
    attributes,
    relationships: {
      subscription: { data: { type: "webhook-subscriptions", id: "01900000-000f-7310-8000-000000000000" } },
      redeliveryOf: { data: redeliveryOf === null ? null : { type: "webhook-deliveries", id: redeliveryOf } },
    },
  };
}

const CUSTOMER_SERVICES = "/api/platform/v1/organization/customer-services";

describe("customer services", () => {
  it("registers a customer service and returns its etag", async () => {
    platform.answer(CUSTOMER_SERVICES, () => ({
      status: 201,
      headers: { etag: '"v1"' },
      body: {
        data: {
          type: "customer-services",
          id: "01900000-000f-7310-8000-000000000000",
          attributes: {
            slug: "x-invoices",
            url: "https://invoices.test",
            status: "active",
            manifestState: "pending",
            manifestReason: null,
            manifestFetchedAt: null,
          },
        },
      },
    }));

    const created = await bearerClient().customerServices.create({
      slug: "x-invoices",
      name: "Invoices",
      url: "https://invoices.test",
      certificateAuthority: "-----BEGIN CERTIFICATE-----",
    });

    expect(created).toEqual({
      id: "01900000-000f-7310-8000-000000000000",
      slug: "x-invoices",
      url: "https://invoices.test",
      status: "active",
      manifestState: "pending",
      manifestReason: null,
      manifestFetchedAt: null,
      serviceAccountId: null,
      etag: '"v1"',
    });
    const [sent] = requestsTo(CUSTOMER_SERVICES);
    expect(sent?.method).toBe("POST");
    expect(sent?.headers["content-type"]).toBe("application/vnd.api+json");
    expect(JSON.parse(sent?.body ?? "")).toEqual({
      data: {
        type: "customer-services",
        attributes: {
          slug: "x-invoices",
          name: "Invoices",
          url: "https://invoices.test",
          certificateAuthority: "-----BEGIN CERTIFICATE-----",
        },
      },
    });
  });

  it("changes and deletes a customer service with If-Match", async () => {
    platform.answer(`${CUSTOMER_SERVICES}/01900000-000f-7310-8000-000000000000`, (request) =>
      request.method === "DELETE"
        ? { status: 204 }
        : {
            status: 200,
            headers: { etag: '"v2"' },
            body: {
              data: {
                type: "customer-services",
                id: "01900000-000f-7310-8000-000000000000",
                attributes: { status: "disabled" },
              },
            },
          },
    );
    const client = bearerClient();

    const updated = await client.customerServices.update("01900000-000f-7310-8000-000000000000", {
      etag: '"v1"',
      status: "disabled",
    });
    await client.customerServices.delete("01900000-000f-7310-8000-000000000000", { etag: '"v2"' });

    expect(updated).toEqual({
      id: "01900000-000f-7310-8000-000000000000",
      status: "disabled",
      serviceAccountId: null,
      etag: '"v2"',
    });
    const [patch, remove] = requestsTo(`${CUSTOMER_SERVICES}/01900000-000f-7310-8000-000000000000`);
    expect([patch?.method, patch?.headers["if-match"]]).toEqual(["PATCH", '"v1"']);
    expect(JSON.parse(patch?.body ?? "")).toEqual({
      data: {
        type: "customer-services",
        id: "01900000-000f-7310-8000-000000000000",
        attributes: { status: "disabled" },
      },
    });
    expect([remove?.method, remove?.headers["if-match"]]).toEqual(["DELETE", '"v2"']);
  });

  it("names the service account of a customer service and reads it back", async () => {
    const account = "01900000-0004-7310-8000-000000000000";
    platform.answer(`${CUSTOMER_SERVICES}/01900000-000f-7310-8000-000000000000`, (request) => ({
      status: 200,
      headers: { etag: '"v3"' },
      body: {
        data: {
          type: "customer-services",
          id: "01900000-000f-7310-8000-000000000000",
          attributes: {},
          relationships: {
            serviceAccount: { data: JSON.parse(request.body).data.relationships.serviceAccount.data },
          },
        },
      },
    }));
    const client = bearerClient();

    const linked = await client.customerServices.update("01900000-000f-7310-8000-000000000000", {
      etag: '"v2"',
      serviceAccountId: account,
    });
    const unlinked = await client.customerServices.update("01900000-000f-7310-8000-000000000000", {
      etag: '"v3"',
      serviceAccountId: null,
    });

    expect([linked.serviceAccountId, unlinked.serviceAccountId]).toEqual([account, null]);
    const [first] = requestsTo(`${CUSTOMER_SERVICES}/01900000-000f-7310-8000-000000000000`);
    expect(JSON.parse(first?.body ?? "").data.relationships).toEqual({
      serviceAccount: { data: { type: "service-accounts", id: account } },
    });
  });

  it("refuses an answer without the etag and an id that is no id", async () => {
    platform.answer(`${CUSTOMER_SERVICES}/01900000-000f-7310-8000-000000000000`, () => ({
      status: 200,
      body: {
        data: { type: "customer-services", id: "01900000-000f-7310-8000-000000000000", attributes: {} },
      },
    }));
    const client = bearerClient();

    expect(
      (await rejectionOf(client.customerServices.get("01900000-000f-7310-8000-000000000000"))).status,
    ).toBe(502);
    expect((await rejectionOf(client.customerServices.delete("../x", { etag: '"v"' }))).code).toBe(
      "bad_request",
    );
  });
});

const PROXY_ROUTES = "/api/platform/v1/proxy-routes";

describe("proxy routes", () => {
  it("registers a route of the service, off unless switched on, and returns its etag", async () => {
    platform.answer(PROXY_ROUTES, () => ({
      status: 201,
      headers: { etag: '"v1"' },
      body: {
        data: {
          type: "proxy-routes",
          id: "01900000-0010-7310-8000-000000000000",
          attributes: {
            service: "connector",
            target: "jira",
            url: "https://connector.test",
            isEnabled: false,
          },
        },
      },
    }));

    const created = await bearerClient().proxyRoutes.create({
      target: "jira",
      url: "https://connector.test",
    });

    expect(created).toEqual({
      id: "01900000-0010-7310-8000-000000000000",
      service: "connector",
      target: "jira",
      url: "https://connector.test",
      isEnabled: false,
      etag: '"v1"',
    });
    const [sent] = requestsTo(PROXY_ROUTES);
    expect(sent?.method).toBe("POST");
    expect(JSON.parse(sent?.body ?? "")).toEqual({
      data: { type: "proxy-routes", attributes: { target: "jira", url: "https://connector.test" } },
    });
  });

  it("switches a route on and deletes it with If-Match", async () => {
    platform.answer(`${PROXY_ROUTES}/01900000-0010-7310-8000-000000000000`, (request) =>
      request.method === "DELETE"
        ? { status: 204 }
        : {
            status: 200,
            headers: { etag: '"v2"' },
            body: {
              data: {
                type: "proxy-routes",
                id: "01900000-0010-7310-8000-000000000000",
                attributes: { isEnabled: true, certificateAuthority: null },
              },
            },
          },
    );
    const client = bearerClient();

    const updated = await client.proxyRoutes.update("01900000-0010-7310-8000-000000000000", {
      etag: '"v1"',
      isEnabled: true,
      certificateAuthority: null,
    });
    await client.proxyRoutes.delete("01900000-0010-7310-8000-000000000000", { etag: '"v2"' });

    expect(updated).toEqual({
      id: "01900000-0010-7310-8000-000000000000",
      isEnabled: true,
      certificateAuthority: null,
      etag: '"v2"',
    });
    const [patch, removal] = requestsTo(`${PROXY_ROUTES}/01900000-0010-7310-8000-000000000000`);
    expect(patch?.headers["if-match"]).toBe('"v1"');
    expect(JSON.parse(patch?.body ?? "")).toEqual({
      data: {
        type: "proxy-routes",
        id: "01900000-0010-7310-8000-000000000000",
        attributes: { isEnabled: true, certificateAuthority: null },
      },
    });
    expect(removal?.method).toBe("DELETE");
    expect(removal?.headers["if-match"]).toBe('"v2"');
  });

  it("lists the routes of the service and refuses an id that is no id", async () => {
    platform.answer(PROXY_ROUTES, () => ({
      status: 200,
      body: {
        data: [
          {
            type: "proxy-routes",
            id: "01900000-0010-7310-8000-000000000000",
            attributes: { target: "jira" },
          },
        ],
      },
    }));
    const client = bearerClient();

    const routes = await collect(client.proxyRoutes.list({ sort: "target" }));

    expect(routes).toEqual([{ id: "01900000-0010-7310-8000-000000000000", target: "jira" }]);
    expect(requestsTo(PROXY_ROUTES)[0]?.url.searchParams.get("sort")).toBe("target");
    expect((await rejectionOf(client.proxyRoutes.get("../x"))).code).toBe("bad_request");
  });
});

const ADDRESS_AUTHORITIES = "/api/platform/v1/address-certificate-authorities";

describe("certificate authorities of addresses", () => {
  const id = "01900000-0011-7310-8000-000000000000";
  const attributes = { origin: "https://service.test:8443", certificateAuthority: "PEM" };

  it("registers the authority of an origin and returns its etag", async () => {
    platform.answer(ADDRESS_AUTHORITIES, () => ({
      status: 201,
      headers: { etag: '"v1"' },
      body: {
        data: {
          type: "address-certificate-authorities",
          id,
          attributes: { ...attributes, service: "notes" },
        },
      },
    }));

    const created = await bearerClient().addressCertificateAuthorities.create(attributes);

    expect(created).toEqual({ id, ...attributes, service: "notes", etag: '"v1"' });
    const [sent] = requestsTo(ADDRESS_AUTHORITIES);
    expect(sent?.method).toBe("POST");
    expect(JSON.parse(sent?.body ?? "")).toEqual({
      data: { type: "address-certificate-authorities", attributes },
    });
  });

  it("registers an address without an authority, and blocks one", async () => {
    const data = { type: "address-certificate-authorities", id };
    const blocked = { origin: attributes.origin, certificateAuthority: null, isBlocked: true };
    platform.answer(ADDRESS_AUTHORITIES, () => ({
      status: 201,
      headers: { etag: '"v1"' },
      body: { data: { ...data, attributes: blocked } },
    }));
    platform.answer(`${ADDRESS_AUTHORITIES}/${id}`, () => ({
      status: 200,
      headers: { etag: '"v2"' },
      body: { data: { ...data, attributes: { ...blocked, isBlocked: false } } },
    }));
    const { addressCertificateAuthorities } = bearerClient();

    expect(await addressCertificateAuthorities.create(blocked)).toEqual({ id, ...blocked, etag: '"v1"' });
    const updated = await addressCertificateAuthorities.update(id, { etag: '"v1"', isBlocked: false });

    expect(updated).toEqual({ id, ...blocked, isBlocked: false, etag: '"v2"' });
    expect(JSON.parse(requestsTo(ADDRESS_AUTHORITIES)[0]?.body ?? "")).toEqual({
      data: { type: "address-certificate-authorities", attributes: blocked },
    });
    expect(JSON.parse(requestsTo(`${ADDRESS_AUTHORITIES}/${id}`)[0]?.body ?? "")).toEqual({
      data: { ...data, attributes: { isBlocked: false } },
    });
  });

  it("rejects with the conflict of an origin that has an authority", async () => {
    platform.answer(ADDRESS_AUTHORITIES, () => ({
      status: 409,
      body: { errors: [{ status: "409", code: "conflict", title: "Conflict" }] },
    }));

    const rejection = await rejectionOf(bearerClient().addressCertificateAuthorities.create(attributes));

    expect(rejection.status).toBe(409);
    expect(rejection.code).toBe("conflict");
  });

  it("replaces the authority and deletes the entry with If-Match", async () => {
    platform.answer(`${ADDRESS_AUTHORITIES}/${id}`, (request) =>
      request.method === "DELETE"
        ? { status: 204 }
        : {
            status: 200,
            headers: { etag: '"v2"' },
            body: {
              data: {
                type: "address-certificate-authorities",
                id,
                attributes: { certificateAuthority: "NEW" },
              },
            },
          },
    );
    const client = bearerClient();

    const updated = await client.addressCertificateAuthorities.update(id, {
      etag: '"v1"',
      certificateAuthority: "NEW",
    });
    await client.addressCertificateAuthorities.delete(id, { etag: '"v2"' });

    expect(updated).toEqual({ id, certificateAuthority: "NEW", etag: '"v2"' });
    const [patch, removal] = requestsTo(`${ADDRESS_AUTHORITIES}/${id}`);
    expect(patch?.headers["if-match"]).toBe('"v1"');
    expect(JSON.parse(patch?.body ?? "")).toEqual({
      data: { type: "address-certificate-authorities", id, attributes: { certificateAuthority: "NEW" } },
    });
    expect(removal?.method).toBe("DELETE");
    expect(removal?.headers["if-match"]).toBe('"v2"');
  });

  it("lists the entries of the service, reads one and refuses an id that is no id", async () => {
    const data = { type: "address-certificate-authorities", id, attributes };
    platform.answer(ADDRESS_AUTHORITIES, () => ({ status: 200, body: { data: [data] } }));
    platform.answer(`${ADDRESS_AUTHORITIES}/${id}`, () => ({
      status: 200,
      headers: { etag: '"v1"' },
      body: { data },
    }));
    const { addressCertificateAuthorities } = bearerClient();

    expect(await collect(addressCertificateAuthorities.list({ sort: "origin" }))).toEqual([
      { id, ...attributes },
    ]);
    expect(requestsTo(ADDRESS_AUTHORITIES)[0]?.url.searchParams.get("sort")).toBe("origin");
    expect(await addressCertificateAuthorities.get(id)).toEqual({ id, ...attributes, etag: '"v1"' });
    expect((await rejectionOf(addressCertificateAuthorities.get("../x"))).code).toBe("bad_request");
  });
});

const CERTIFICATE_AUTHORITY = "/api/platform/v1/organization/certificate-authority";

describe("certificate authority", () => {
  it("reads the certificate of the organisation's authority", async () => {
    platform.answer(CERTIFICATE_AUTHORITY, () => ({
      status: 200,
      body: {
        data: {
          type: "certificate-authorities",
          id: "01900000-0001-7310-8000-000000000000",
          attributes: {
            certificate: "-----BEGIN CERTIFICATE-----",
            fingerprintSha256: "AB:CD",
            validUntil: "2046-12-17T00:00:00.000Z",
          },
        },
      },
    }));

    const authority = await bearerClient().certificateAuthority.get();

    expect(authority).toEqual({
      id: "01900000-0001-7310-8000-000000000000",
      certificate: "-----BEGIN CERTIFICATE-----",
      fingerprintSha256: "AB:CD",
      validUntil: "2046-12-17T00:00:00.000Z",
    });
    expect(requestsTo(CERTIFICATE_AUTHORITY)[0]?.method).toBe("GET");
  });

  it("refuses an answer of another type", async () => {
    platform.answer(CERTIFICATE_AUTHORITY, () => ({
      status: 200,
      body: { data: { type: "organizations", id: "01900000-0001-7310-8000-000000000000", attributes: {} } },
    }));

    expect((await rejectionOf(bearerClient().certificateAuthority.get())).status).toBe(502);
  });
});

const CUSTOMER_MODULES = "/api/platform/v1/organization/customer-modules";
const LOCAL_MODULES = "/api/platform/v1/auth/local-modules";
const MODULES = "/api/platform/v1/organization/modules";

describe("modules", () => {
  it("registers a customer module and returns its etag", async () => {
    platform.answer(CUSTOMER_MODULES, () => ({
      status: 201,
      headers: { etag: '"v1"' },
      body: {
        data: {
          type: "customer-modules",
          id: "01900000-000f-7310-8000-000000000000",
          attributes: {
            slug: "x-invoices",
            name: "Invoices",
            url: "https://invoices.test",
            status: "active",
          },
        },
      },
    }));

    const created = await bearerClient().customerModules.create({
      slug: "x-invoices",
      name: "Invoices",
      url: "https://invoices.test",
    });

    expect(created).toEqual({
      id: "01900000-000f-7310-8000-000000000000",
      slug: "x-invoices",
      name: "Invoices",
      url: "https://invoices.test",
      status: "active",
      etag: '"v1"',
    });
    const [sent] = requestsTo(CUSTOMER_MODULES);
    expect(sent?.method).toBe("POST");
    expect(JSON.parse(sent?.body ?? "")).toEqual({
      data: {
        type: "customer-modules",
        attributes: { slug: "x-invoices", name: "Invoices", url: "https://invoices.test" },
      },
    });
  });

  it("changes and deletes a customer module with If-Match", async () => {
    platform.answer(`${CUSTOMER_MODULES}/01900000-000f-7310-8000-000000000000`, (request) =>
      request.method === "DELETE"
        ? { status: 204 }
        : {
            status: 200,
            headers: { etag: '"v2"' },
            body: {
              data: {
                type: "customer-modules",
                id: "01900000-000f-7310-8000-000000000000",
                attributes: { status: "disabled" },
              },
            },
          },
    );
    const client = bearerClient();

    const updated = await client.customerModules.update("01900000-000f-7310-8000-000000000000", {
      etag: '"v1"',
      status: "disabled",
    });
    await client.customerModules.delete("01900000-000f-7310-8000-000000000000", { etag: '"v2"' });

    expect(updated).toEqual({ id: "01900000-000f-7310-8000-000000000000", status: "disabled", etag: '"v2"' });
    const [patch, remove] = requestsTo(`${CUSTOMER_MODULES}/01900000-000f-7310-8000-000000000000`);
    expect([patch?.method, patch?.headers["if-match"]]).toEqual(["PATCH", '"v1"']);
    expect([remove?.method, remove?.headers["if-match"]]).toEqual(["DELETE", '"v2"']);
  });

  it("enters, changes and deletes a local module", async () => {
    platform.answer(LOCAL_MODULES, () => ({
      status: 201,
      headers: { etag: '"v1"' },
      body: {
        data: {
          type: "local-modules",
          id: "01900000-000f-7310-8000-000000000000",
          attributes: { slug: "x-invoices", url: "http://localhost:5173", isEnabled: true },
        },
      },
    }));
    platform.answer(`${LOCAL_MODULES}/01900000-000f-7310-8000-000000000000`, (request) =>
      request.method === "DELETE"
        ? { status: 204 }
        : {
            status: 200,
            headers: { etag: '"v2"' },
            body: {
              data: {
                type: "local-modules",
                id: "01900000-000f-7310-8000-000000000000",
                attributes: { isEnabled: false },
              },
            },
          },
    );
    const client = bearerClient();

    const created = await client.localModules.create({ slug: "x-invoices", url: "http://localhost:5173" });
    const updated = await client.localModules.update(created.id, { etag: created.etag, isEnabled: false });
    await client.localModules.delete(created.id, { etag: updated.etag });

    expect(created).toMatchObject({ slug: "x-invoices", url: "http://localhost:5173", etag: '"v1"' });
    expect(updated).toEqual({ id: created.id, isEnabled: false, etag: '"v2"' });
    const [post] = requestsTo(LOCAL_MODULES);
    expect(JSON.parse(post?.body ?? "")).toEqual({
      data: { type: "local-modules", attributes: { slug: "x-invoices", url: "http://localhost:5173" } },
    });
    const [patch, remove] = requestsTo(`${LOCAL_MODULES}/${created.id}`);
    expect([patch?.method, patch?.headers["if-match"]]).toEqual(["PATCH", '"v1"']);
    expect([remove?.method, remove?.headers["if-match"]]).toEqual(["DELETE", '"v2"']);
  });

  it("reads a local module with the etag its next change needs", async () => {
    platform.answer(`${LOCAL_MODULES}/01900000-000f-7310-8000-000000000000`, () => ({
      status: 200,
      headers: { etag: '"v3"' },
      body: {
        data: {
          type: "local-modules",
          id: "01900000-000f-7310-8000-000000000000",
          attributes: { slug: "x-invoices", url: "http://localhost:5173", isEnabled: true },
        },
      },
    }));

    const read = await bearerClient().localModules.get("01900000-000f-7310-8000-000000000000");

    expect(read).toMatchObject({ slug: "x-invoices", isEnabled: true, etag: '"v3"' });
  });

  it("lists the modules of the organisation in their order", async () => {
    platform.answer(MODULES, () => ({
      status: 200,
      body: {
        data: [
          {
            type: "modules",
            id: "notes",
            attributes: { name: "Notes", source: "installation", position: 0 },
          },
          {
            type: "modules",
            id: "x-invoices",
            attributes: { name: "Invoices", source: "tenant", position: 1 },
          },
        ],
      },
    }));

    const page = await bearerClient().modules.page();

    expect(page.items.map((module) => module.id)).toEqual(["notes", "x-invoices"]);
    expect(page.items[1]).toMatchObject({ source: "tenant", position: 1 });
  });
});

describe("webhooks", () => {
  it("creates a subscription and returns its secret and etag", async () => {
    platform.answer(`${WEBHOOKS}-subscriptions`, () => ({
      status: 201,
      headers: { etag: '"v1"' },
      body: {
        data: {
          type: "webhook-subscriptions",
          id: "01900000-000f-7310-8000-000000000000",
          attributes: { url: "https://siem.test/in", status: "active" },
        },
        meta: { credential: "whsec_abc" },
      },
    }));

    const created = await bearerClient().webhookSubscriptions.create({
      url: "https://siem.test/in",
      eventTypes: ["gateway.*"],
      description: "SIEM",
    });

    expect(created).toEqual({
      subscription: {
        id: "01900000-000f-7310-8000-000000000000",
        url: "https://siem.test/in",
        status: "active",
        etag: '"v1"',
      },
      secret: "whsec_abc",
    });
    const [sent] = requestsTo(`${WEBHOOKS}-subscriptions`);
    expect(sent?.method).toBe("POST");
    expect(sent?.headers["content-type"]).toBe("application/vnd.api+json");
    // Never keyed: the platform would keep the secret to replay the answer.
    expect(sent?.headers["idempotency-key"]).toBeUndefined();
    expect(JSON.parse(sent?.body ?? "")).toEqual({
      data: {
        type: "webhook-subscriptions",
        attributes: { url: "https://siem.test/in", eventTypes: ["gateway.*"], description: "SIEM" },
      },
    });
  });

  it("changes and deletes a subscription with If-Match", async () => {
    platform.answer(`${WEBHOOKS}-subscriptions/01900000-000f-7310-8000-000000000000`, (request) =>
      request.method === "DELETE"
        ? { status: 204 }
        : {
            status: 200,
            headers: { etag: '"v2"' },
            body: {
              data: {
                type: "webhook-subscriptions",
                id: "01900000-000f-7310-8000-000000000000",
                attributes: { status: "disabled" },
              },
            },
          },
    );
    const client = bearerClient();

    const updated = await client.webhookSubscriptions.update("01900000-000f-7310-8000-000000000000", {
      etag: '"v1"',
      status: "disabled",
    });
    await client.webhookSubscriptions.delete("01900000-000f-7310-8000-000000000000", { etag: '"v2"' });

    expect(updated).toEqual({ id: "01900000-000f-7310-8000-000000000000", status: "disabled", etag: '"v2"' });
    const [patch, remove] = requestsTo(`${WEBHOOKS}-subscriptions/01900000-000f-7310-8000-000000000000`);
    expect([patch?.method, patch?.headers["if-match"]]).toEqual(["PATCH", '"v1"']);
    expect(JSON.parse(patch?.body ?? "")).toEqual({
      data: {
        type: "webhook-subscriptions",
        id: "01900000-000f-7310-8000-000000000000",
        attributes: { status: "disabled" },
      },
    });
    expect([remove?.method, remove?.headers["if-match"]]).toEqual(["DELETE", '"v2"']);
  });

  it("rotates the secret and refuses an answer without the secret or the etag", async () => {
    let answer: StubAnswer = {
      status: 200,
      headers: { etag: '"v3"' },
      body: {
        data: { type: "webhook-subscriptions", id: "01900000-000f-7310-8000-000000000000", attributes: {} },
        meta: { credential: "whsec_new" },
      },
    };
    platform.answer(
      `${WEBHOOKS}-subscriptions/01900000-000f-7310-8000-000000000000/rotate-secret`,
      () => answer,
    );
    const client = bearerClient();

    expect(await client.webhookSubscriptions.rotateSecret("01900000-000f-7310-8000-000000000000")).toEqual({
      subscription: { id: "01900000-000f-7310-8000-000000000000", etag: '"v3"' },
      secret: "whsec_new",
    });
    answer = {
      ...answer,
      body: {
        data: { type: "webhook-subscriptions", id: "01900000-000f-7310-8000-000000000000", attributes: {} },
      },
    };
    expect(
      await rejectionOf(client.webhookSubscriptions.rotateSecret("01900000-000f-7310-8000-000000000000")),
    ).toMatchObject({
      code: "internal",
      status: 502,
    });
    platform.answer(`${WEBHOOKS}-subscriptions/01900000-000f-7310-8000-000000000000`, () => ({
      status: 200,
      body: {
        data: { type: "webhook-subscriptions", id: "01900000-000f-7310-8000-000000000000", attributes: {} },
      },
    }));
    expect(
      (await rejectionOf(client.webhookSubscriptions.get("01900000-000f-7310-8000-000000000000"))).status,
    ).toBe(502);
  });

  it("lists the deliveries of a subscription with their subscription and redelivers one", async () => {
    platform.answer(`${WEBHOOKS}-deliveries`, () => ({
      status: 200,
      body: {
        data: [
          delivery(
            "01900000-000e-7320-8000-000000000000",
            { status: "succeeded", attempts: 1, responseStatus: 204 },
            "01900000-000e-7310-8000-000000000000",
          ),
        ],
      },
    }));
    platform.answer(`${WEBHOOKS}-deliveries/01900000-000e-7320-8000-000000000000/redeliver`, () => ({
      status: 201,
      headers: { etag: '"d3"' },
      body: {
        data: delivery(
          "01900000-000e-7330-8000-000000000000",
          { status: "pending", attempts: 0 },
          "01900000-000e-7320-8000-000000000000",
        ),
      },
    }));
    const client = bearerClient();

    const page = await client.webhookDeliveries.page({
      filter: { subscription: ["01900000-000f-7310-8000-000000000000"] },
    });
    const redelivery = await client.webhookDeliveries.redeliver("01900000-000e-7320-8000-000000000000");

    expect(page.items).toEqual([
      {
        id: "01900000-000e-7320-8000-000000000000",
        status: "succeeded",
        attempts: 1,
        responseStatus: 204,
        subscriptionId: "01900000-000f-7310-8000-000000000000",
        redeliveryOf: "01900000-000e-7310-8000-000000000000",
      },
    ]);
    expect(redelivery).toEqual({
      id: "01900000-000e-7330-8000-000000000000",
      status: "pending",
      attempts: 0,
      subscriptionId: "01900000-000f-7310-8000-000000000000",
      redeliveryOf: "01900000-000e-7320-8000-000000000000",
    });
    expect(requestsTo(`${WEBHOOKS}-deliveries`)[0]?.url.searchParams.get("filter[subscription]")).toBe(
      "01900000-000f-7310-8000-000000000000",
    );
    expect(
      requestsTo(`${WEBHOOKS}-deliveries/01900000-000e-7320-8000-000000000000/redeliver`)[0]?.method,
    ).toBe("POST");
  });

  it("maps a refused redelivery to FundusError and refuses ids that are none", async () => {
    platform.answer(`${WEBHOOKS}-deliveries/01900000-000e-7310-8000-000000000000/redeliver`, () => ({
      status: 409,
      body: { errors: [{ status: "409", code: "subscription_disabled", detail: "Disabled." }] },
    }));
    const client = bearerClient();

    expect(
      await rejectionOf(client.webhookDeliveries.redeliver("01900000-000e-7310-8000-000000000000")),
    ).toMatchObject({
      code: "subscription_disabled",
      status: 409,
    });
    expect((await rejectionOf(client.webhookSubscriptions.delete("../x", { etag: '"v"' }))).code).toBe(
      "bad_request",
    );
    expect(requestsTo(`${WEBHOOKS}-subscriptions/../x`)).toHaveLength(0);
  });
});

const NOTIFICATIONS = "/api/platform/v1/auth/notifications";

/** A `notifications` resource of the stub. */
function notification(id: string, attributes: Record<string, unknown>) {
  return { type: "notifications", id, attributes, links: { self: `${NOTIFICATIONS}/${id}` } };
}

describe("identity providers", () => {
  const PROVIDERS = "/api/platform/v1/identity-providers";
  const ID = "01900000-000f-7330-8000-000000000000";

  it("creates a provider with its secret and never reads the secret back", async () => {
    platform.answer(PROVIDERS, () => ({
      status: 201,
      headers: { etag: '"v1"' },
      body: {
        data: {
          type: "identity-providers",
          id: ID,
          attributes: {
            name: "Kestrel ID",
            issuer: "https://id.kestrel.test",
            clientId: "fundus",
            clientSecretUpdatedAt: "2026-12-20T10:00:00Z",
            clientSecret: "leaked",
          },
        },
      },
    }));

    const created = await bearerClient().identityProviders.create({
      name: "Kestrel ID",
      issuer: "https://id.kestrel.test",
      clientId: "fundus",
      clientSecret: "s3cret",
      emailDomains: ["kestrel.test"],
    });

    expect(created).toEqual({
      id: ID,
      name: "Kestrel ID",
      issuer: "https://id.kestrel.test",
      clientId: "fundus",
      clientSecretUpdatedAt: "2026-12-20T10:00:00Z",
      etag: '"v1"',
    });
    const [sent] = requestsTo(PROVIDERS);
    expect(sent?.method).toBe("POST");
    expect(JSON.parse(sent?.body ?? "")).toEqual({
      data: {
        type: "identity-providers",
        attributes: {
          name: "Kestrel ID",
          issuer: "https://id.kestrel.test",
          clientId: "fundus",
          clientSecret: "s3cret",
          scopes: ["openid", "email", "profile"],
          emailDomains: ["kestrel.test"],
        },
      },
    });
  });

  it("changes and deletes a provider with If-Match", async () => {
    platform.answer(`${PROVIDERS}/${ID}`, (request) =>
      request.method === "DELETE"
        ? { status: 204 }
        : {
            status: 200,
            headers: { etag: '"v2"' },
            body: { data: { type: "identity-providers", id: ID, attributes: { status: "disabled" } } },
          },
    );
    const client = bearerClient();

    const updated = await client.identityProviders.update(ID, {
      etag: '"v1"',
      status: "disabled",
      scopes: ["openid"],
    });
    await client.identityProviders.delete(ID, { etag: '"v2"' });

    expect(updated).toEqual({ id: ID, status: "disabled", etag: '"v2"' });
    const [patch, remove] = requestsTo(`${PROVIDERS}/${ID}`);
    expect([patch?.method, patch?.headers["if-match"]]).toEqual(["PATCH", '"v1"']);
    expect(JSON.parse(patch?.body ?? "")).toEqual({
      data: { type: "identity-providers", id: ID, attributes: { status: "disabled", scopes: ["openid"] } },
    });
    expect([remove?.method, remove?.headers["if-match"]]).toEqual(["DELETE", '"v2"']);
  });
});

describe("notifications", () => {
  const first = "01900000-0011-7310-8000-000000000000";
  const second = "01900000-0011-7320-8000-000000000000";

  it("lists the unread notifications over every page, sorted by createdAt, with the session", async () => {
    platform.answer(NOTIFICATIONS, (request) =>
      request.url.searchParams.get("page[after]") === "c2"
        ? {
            status: 200,
            body: { data: [notification(second, { title: "Second", isRead: false })], links: { next: null } },
          }
        : {
            status: 200,
            body: {
              data: [notification(first, { title: "First", isRead: false })],
              links: { next: `${NOTIFICATIONS}?page%5Bafter%5D=c2` },
            },
          },
    );
    const { client } = moduleClient();

    const unread = await collect(
      client.notifications.list({ filter: { isRead: false }, sort: "createdAt", pageSize: 1 }),
    );

    expect(unread).toEqual([
      { id: first, title: "First", isRead: false },
      { id: second, title: "Second", isRead: false },
    ]);
    const [page, next] = requestsTo(NOTIFICATIONS);
    expect(Object.fromEntries(page?.url.searchParams ?? [])).toEqual({
      "filter[isRead]": "false",
      sort: "createdAt",
      "page[size]": "1",
    });
    expect(next?.url.searchParams.get("filter[isRead]")).toBe("false");
    expect(next?.url.searchParams.get("page[after]")).toBe("c2");
    expect([page?.headers.cookie, page?.headers.authorization]).toEqual(["session=s", undefined]);
  });

  it("filters the read notifications, or none without a filter", async () => {
    platform.answer(NOTIFICATIONS, () => ({ status: 200, body: { data: [], links: { next: null } } }));
    const { client } = moduleClient();

    await client.notifications.page({ filter: { isRead: true } });
    await client.notifications.page({ filter: {} });
    await client.notifications.page();

    expect(requestsTo(NOTIFICATIONS).map((request) => Object.fromEntries(request.url.searchParams))).toEqual([
      { "filter[isRead]": "true" },
      {},
      {},
    ]);
  });

  it("reads a notification with its etag and marks it as read with If-Match", async () => {
    platform.answer(`${NOTIFICATIONS}/${first}`, (request) => ({
      status: 200,
      headers: { etag: request.method === "PATCH" ? '"v2"' : '"v1"' },
      body: { data: notification(first, { title: "First", isRead: request.method === "PATCH" }) },
    }));
    const { client } = moduleClient();

    const found = await client.notifications.get(first);
    const updated = await client.notifications.update(found.id, { etag: found.etag, isRead: true });

    expect(found).toEqual({ id: first, title: "First", isRead: false, etag: '"v1"' });
    expect(updated).toEqual({ id: first, title: "First", isRead: true, etag: '"v2"' });
    const [, patch] = requestsTo(`${NOTIFICATIONS}/${first}`);
    expect([patch?.method, patch?.headers["if-match"], patch?.headers["content-type"]]).toEqual([
      "PATCH",
      '"v1"',
      "application/vnd.api+json",
    ]);
    expect(JSON.parse(patch?.body ?? "")).toEqual({
      data: { type: "notifications", id: first, attributes: { isRead: true } },
    });
  });

  it("maps errors and refuses an answer without the etag and an id that is no id", async () => {
    platform.answer(`${NOTIFICATIONS}/${first}`, () => ({
      status: 200,
      body: { data: notification(first, { isRead: false }) },
    }));
    platform.answer(`${NOTIFICATIONS}/${second}`, () => ({
      status: 412,
      body: { errors: [{ code: "precondition_failed", detail: "It changed." }] },
    }));
    const { client } = moduleClient();

    expect(await rejectionOf(client.notifications.get(first))).toMatchObject({ status: 502 });
    expect(
      await rejectionOf(client.notifications.update(second, { etag: '"v1"', isRead: true })),
    ).toMatchObject({ code: "precondition_failed", status: 412 });
    expect((await rejectionOf(client.notifications.get("../users"))).code).toBe("bad_request");
    expect(platform.requests).toHaveLength(2);
  });
});

describe("module fetch", () => {
  it("sends requests through the module's fetch without a bearer token", async () => {
    platform.answer(`${ORGANIZATION}/users/01900000-0000-7310-8000-000000000000`, () => ({
      status: 200,
      body: { data: resource("users", "01900000-0000-7310-8000-000000000000") },
    }));
    allowEverything();
    const { client, sent } = moduleClient();

    await client.users.get("01900000-0000-7310-8000-000000000000");
    await client.authz.check({ resource: "gateway/server:srv_1", permission: "call" });

    expect(sent.map((request) => request.redirect)).toEqual(["error", "error"]);
    expect(
      platform.requests.map((request) => [request.headers.authorization, request.headers.cookie]),
    ).toEqual([
      [undefined, "session=s"],
      [undefined, "session=s"],
    ]);
  });

  it("keeps the code, status and message of a FundusError of the module's fetch", async () => {
    const thrown = new FundusError("server_exists", "A server with this name exists.", { status: 409 });
    const client = createPlatformClient({
      platformUrl: platform.url,
      transport: moduleFetch(() => Promise.reject(thrown)),
    });

    const error = await rejectionOf(client.users.get("01900000-0000-7310-8000-000000000000"));

    expect(error).toMatchObject({
      code: "server_exists",
      status: 409,
      message: "A server with this name exists.",
    });
  });

  it("keeps the code and status of a FundusError of another copy of @fundusstack/platform-sdk/core, as a federated host throws it", async () => {
    class HostFundusError extends Error {
      override readonly name = "FundusError";
      constructor(
        readonly code: string,
        message: string,
        readonly status: number,
        readonly details: Record<string, unknown>,
      ) {
        super(message);
      }
    }
    const thrown = new HostFundusError("server_exists", "A server with this name exists.", 409, {
      errors: [{ code: "server_exists" }],
    });
    const client = createPlatformClient({
      platformUrl: platform.url,
      transport: moduleFetch(() => Promise.reject(thrown)),
    });

    const error = await rejectionOf(client.users.get("01900000-0000-7310-8000-000000000000"));

    expect(error).toMatchObject({
      code: "server_exists",
      message: "A server with this name exists.",
      status: 409,
      details: { errors: [expect.objectContaining({ code: "server_exists" })] },
    });
  });

  it("does not deliver events from the browser", async () => {
    const { client } = moduleClient();
    const event: IDeliverableEvent = {
      id: "01900000-000c-7310-8000-000000000000",
      type: "gateway.virtual_server.created",
      tenantId: "01900000-0001-7413-8100-000000000000",
      occurredAt: "2026-12-01T10:00:00.000Z",
      actor: { type: "user", id: "01900000-0000-7310-8000-000000000000" },
      data: { virtualServerId: "vsv_1" },
    };

    expect((await rejectionOf(client.events.publish(event))).code).toBe("forbidden");
    expect((await rejectionOf(client.events.publish({ ...event, tenantId: undefined } as never))).code).toBe(
      "bad_request",
    );
    expect(platform.requests).toHaveLength(0);
  });
});
