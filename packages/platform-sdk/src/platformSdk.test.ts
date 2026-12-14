import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import { createEvent, FundusError } from "@funduslabs/core";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  createPlatformClient,
  type DeliverableEvent,
  type PlatformCredential,
  createProductCredentials,
  forwardedJwt,
  moduleFetch,
  type ProductCredentials,
} from "./index.ts";

/** A request the stub platform received. */
interface StubRequest {
  readonly method: string;
  readonly url: URL;
  readonly headers: IncomingMessage["headers"];
  readonly body: string;
}

/** What the stub platform answers. */
interface StubAnswer {
  readonly status: number;
  readonly body?: unknown;
  readonly headers?: Record<string, string>;
}

/** The local HTTP stub of the platform a test talks to. */
interface StubPlatform {
  /** `http://127.0.0.1:<port>`. */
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
const RELATIONSHIPS = "/api/platform/v1/authz/relationships";
const RELATIONSHIP_UPDATES = "/api/platform/v1/authz/relationship-updates";
const EVENTS = "/api/platform/v1/events";
const ORGANIZATION = "/api/platform/v1/organization";

let platform: StubPlatform;
let server: Server;

beforeEach(async () => {
  const handlers = new Map<string, (request: StubRequest) => StubAnswer>();
  const requests: StubRequest[] = [];
  server = createServer((incoming: IncomingMessage, outgoing: ServerResponse) => {
    const chunks: Buffer[] = [];
    incoming.on("data", (chunk: Buffer) => chunks.push(chunk));
    incoming.on("end", () => {
      const request: StubRequest = {
        method: incoming.method ?? "GET",
        url: new URL(incoming.url ?? "/", "http://stub"),
        headers: incoming.headers,
        body: Buffer.concat(chunks).toString("utf8"),
      };
      requests.push(request);
      const answer = handlers.get(request.url.pathname)?.(request) ?? { status: 404 };
      outgoing.writeHead(answer.status, { "content-type": "application/json", ...answer.headers });
      outgoing.end(
        typeof answer.body === "string" || answer.body === undefined
          ? answer.body
          : JSON.stringify(answer.body),
      );
    });
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  platform = { url, requests, answer: (path, handler) => handlers.set(path, handler) };
});

afterEach(async () => {
  vi.useRealTimers();
  await new Promise((resolve) => server.close(resolve));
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
        access_token: jwt({ iss: `${platform.url}/`, tenantId, sub: "product:mcp-gateway", n: issued }),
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
  const results = allowed.map((value) => ({ allowed: value }));
  return { data: { type: "evaluations", id: "evl_1", attributes: { results } } };
}

/** A resource of `GET /authz/resources`. */
function resourceOf(id: string): unknown {
  return { type: "resources", id, attributes: { resourceType: "mcp_gateway/server" } };
}

/** The product credentials of the stub product. */
function productCredentials(): ProductCredentials {
  return createProductCredentials({
    platformUrl: platform.url,
    productSlug: "mcp-gateway",
    clientSecret: "s3cret ü",
  });
}

/** A client of tenant `ten_A1` with a forwarded JWT. */
function forwardingClient(): ReturnType<typeof createPlatformClient> {
  return createPlatformClient({
    platformUrl: platform.url,
    transport: forwardedJwt(jwt({ iss: `${platform.url}/`, tenantId: "ten_A1" })),
  });
}

/** A client of tenant `ten_A1` with a product credential. */
function productClient(): ReturnType<typeof createPlatformClient> {
  issueCredentials();
  return createPlatformClient({
    platformUrl: platform.url,
    transport: productCredentials().forTenant("ten_A1"),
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

describe("product credential", () => {
  it("requests a credential for the tenant with the client credentials grant", async () => {
    issueCredentials();
    allowEverything();
    const platformClient = createPlatformClient({
      platformUrl: platform.url,
      transport: productCredentials().forTenant("ten_A1"),
    });

    await platformClient.authz.check({ resource: "mcp_gateway/server:srv_1", permission: "call" });

    const [tokenRequest] = requestsTo(TOKEN);
    expect(tokenRequest?.method).toBe("POST");
    expect(tokenRequest?.headers["content-type"]).toBe("application/x-www-form-urlencoded");
    expect(tokenRequest?.headers.authorization).toBe(
      `Basic ${Buffer.from("mcp-gateway:s3cret+%C3%BC").toString("base64")}`,
    );
    expect(Object.fromEntries(new URLSearchParams(tokenRequest?.body))).toEqual({
      grant_type: "client_credentials",
      resource: "urn:fundus:tenant:ten_A1",
    });
    expect(bearerClaims(requestsTo(EVALUATIONS)[0])).toMatchObject({ tenantId: "ten_A1" });
  });

  it("caches one credential per tenant and shares concurrent requests", async () => {
    issueCredentials();
    allowEverything();
    const credentials = productCredentials();
    const tenantA = createPlatformClient({
      platformUrl: platform.url,
      transport: credentials.forTenant("ten_A1"),
    });
    const tenantB = createPlatformClient({
      platformUrl: platform.url,
      transport: credentials.forTenant("ten_B2"),
    });
    const check = { resource: "mcp_gateway/server:srv_1", permission: "call" };

    await Promise.all([tenantA.authz.check(check), tenantA.authz.check(check), tenantB.authz.check(check)]);
    await tenantA.authz.check(check);

    expect(requestsTo(TOKEN)).toHaveLength(2);
    const credentialsUsed = requestsTo(EVALUATIONS).map((request) => bearerClaims(request));
    expect(credentialsUsed.map((claims) => claims.tenantId).toSorted()).toEqual([
      "ten_A1",
      "ten_A1",
      "ten_A1",
      "ten_B2",
    ]);
    const tokensOfTenantA = credentialsUsed
      .filter((claims) => claims.tenantId === "ten_A1")
      .map((claims) => claims.n);
    expect(new Set(tokensOfTenantA).size).toBe(1);
  });

  it("renews a credential shortly before it expires", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    issueCredentials(300);
    allowEverything();
    const client = createPlatformClient({
      platformUrl: platform.url,
      transport: productCredentials().forTenant("ten_A1"),
    });
    const check = { resource: "mcp_gateway/server:srv_1", permission: "call" };

    await client.authz.check(check);
    vi.advanceTimersByTime(239_000);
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
      transport: productCredentials().forTenant("ten_A1"),
    });

    expect(await client.authz.check({ resource: "mcp_gateway/server:srv_1", permission: "call" })).toBe(
      false,
    );
    expect(requestsTo(EVALUATIONS).map((request) => bearerClaims(request).n)).toEqual([1, 2]);
  });

  it("maps a refused grant to FundusError and does not cache it", async () => {
    platform.answer(TOKEN, () => ({
      status: 400,
      body: { error: "invalid_target", error_description: "this product is not enabled for the tenant" },
    }));
    const client = createPlatformClient({
      platformUrl: platform.url,
      transport: productCredentials().forTenant("ten_A1"),
    });
    const check = { resource: "mcp_gateway/server:srv_1", permission: "call" };

    const error = await rejectionOf(client.authz.check(check));
    await rejectionOf(client.authz.check(check));

    expect(error).toMatchObject({ code: "forbidden", status: 400, details: { error: "invalid_target" } });
    expect(requestsTo(TOKEN)).toHaveLength(2);
    expect(requestsTo(EVALUATIONS)).toHaveLength(0);
  });

  it("refuses a tenant id that is none", async () => {
    const client = createPlatformClient({
      platformUrl: platform.url,
      transport: productCredentials().forTenant("ten_A1&resource=x"),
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
      transport: productCredentials().forTenant("ten_A1"),
    });
    const check = { resource: "mcp_gateway/server:srv_1", permission: "call" };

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
      transport: productCredentials().forTenant("ten_A1"),
    });

    const error = await rejectionOf(client.authz.check({ resource: "a:b", permission: "c" }));

    expect(error).toMatchObject({ code: "rate_limited", status: 429, details: { retryAfter: 30 } });
  });
});

describe("forwarded JWT", () => {
  it("sends the JWT of the request to its tenant", async () => {
    allowEverything();
    const token = jwt({ iss: `${platform.url}/`, tenantId: "ten_A1", aud: "mcp-gateway" });
    const client = createPlatformClient({ platformUrl: platform.url, transport: forwardedJwt(token) });

    await client.authz.check({ resource: "mcp_gateway/server:srv_1", permission: "call" });

    expect(requestsTo(EVALUATIONS)[0]?.headers.authorization).toBe(`Bearer ${token}`);
    expect(requestsTo(TOKEN)).toHaveLength(0);
  });

  it("never sends a token to an issuer outside the platform", async () => {
    const token = jwt({ iss: "http://attacker.test/", tenantId: "ten_A1" });
    const client = createPlatformClient({ platformUrl: platform.url, transport: forwardedJwt(token) });

    const error = await rejectionOf(client.authz.check({ resource: "a:b", permission: "c" }));

    expect(error.code).toBe("unauthenticated");
    expect(platform.requests).toHaveLength(0);
  });

  it("refuses a token that is not a platform JWT", () => {
    expect(() => forwardedJwt("not-a-jwt")).toThrow(FundusError);
  });

  it("sends the request to the tenant origin even when the path starts with two slashes", async () => {
    allowEverything();
    const sentTo: string[] = [];
    const client = createPlatformClient({
      platformUrl: `${platform.url}//`,
      transport: forwardedJwt(jwt({ iss: `${platform.url}/`, tenantId: "ten_A1" })),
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

    const error = await rejectionOf(forwardingClient().authz.check({ resource: "a:b", permission: "c" }));

    expect(error).toMatchObject({ code: "unavailable", status: 503 });
    expect(platform.requests).toHaveLength(1);
  });
});

describe("authz", () => {
  it("evaluates several checks in order and sends the consistency", async () => {
    platform.answer(EVALUATIONS, () => ({
      status: 200,
      body: evaluations(true, false),
    }));

    const allowed = await forwardingClient().authz.evaluate({
      checks: [
        { resource: "mcp_gateway/server:srv_1", permission: "call" },
        { resource: "mcp_gateway/server:srv_2", permission: "call", subject: "user:usr_2" },
      ],
      consistency: { kind: "atLeastAsFresh", zedToken: "zed_1" },
    });

    expect(allowed).toEqual([true, false]);
    const [request] = requestsTo(EVALUATIONS);
    expect(request?.headers["fundus-consistency"]).toBe("at-least-as-fresh=zed_1");
    expect(request?.headers["content-type"]).toBe("application/vnd.api+json");
    expect(JSON.parse(request?.body ?? "")).toEqual({
      data: {
        type: "evaluations",
        attributes: {
          checks: [
            { resource: "mcp_gateway/server:srv_1", permission: "call" },
            { resource: "mcp_gateway/server:srv_2", permission: "call", subject: "user:usr_2" },
          ],
        },
      },
    });
  });

  it("takes 1 to 500 checks", async () => {
    const check = { resource: "mcp_gateway/server:srv_1", permission: "call" };

    expect((await rejectionOf(forwardingClient().authz.evaluate({ checks: [] }))).code).toBe("bad_request");
    expect(
      (
        await rejectionOf(
          forwardingClient().authz.evaluate({ checks: Array.from({ length: 501 }, () => check) }),
        )
      ).code,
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
    for await (const id of forwardingClient().authz.listResources({
      type: "mcp_gateway/server",
      permission: "call",
      pageSize: 2,
      consistency: { kind: "full" },
    })) {
      ids.push(id);
    }

    expect(ids).toEqual(["srv_1", "srv_2", "srv_3"]);
    const [first, second] = requestsTo(RESOURCES);
    expect(Object.fromEntries(first?.url.searchParams ?? [])).toEqual({
      "filter[type]": "mcp_gateway/server",
      "filter[permission]": "call",
      "page[size]": "2",
    });
    expect(first?.headers["fundus-consistency"]).toBe("full");
    expect(second?.url.searchParams.get("page[after]")).toBe("c1");
  });

  it("lists relationships with a filter", async () => {
    const relationship = { resource: "mcp_gateway/server:srv_1", relation: "owner", subject: "user:usr_1" };
    platform.answer(RELATIONSHIPS, () => ({
      status: 200,
      body: {
        data: [
          {
            type: "relationships",
            id: "mcp_gateway/server:srv_1#owner@user:usr_1",
            attributes: relationship,
          },
        ],
        links: {},
      },
    }));

    const relationships = [];
    for await (const found of forwardingClient().authz.listRelationships({
      resourceType: "mcp_gateway/server",
      relation: "owner",
    })) {
      relationships.push(found);
    }

    expect(relationships).toEqual([relationship]);
    expect(Object.fromEntries(requestsTo(RELATIONSHIPS)[0]?.url.searchParams ?? [])).toEqual({
      "filter[resourceType]": "mcp_gateway/server",
      "filter[relation]": "owner",
    });
  });

  it("returns the ZedToken of relationship writes and deletes", async () => {
    platform.answer(RELATIONSHIP_UPDATES, () => ({
      status: 201,
      headers: { "fundus-zedtoken": "zed_write" },
      body: { data: { type: "relationship-updates", id: "rlu_1" } },
    }));
    platform.answer(RELATIONSHIPS, () => ({ status: 204, headers: { "fundus-zedtoken": "zed_delete" } }));
    const update = {
      operation: "touch" as const,
      relationship: { resource: "mcp_gateway/server:srv_1", relation: "owner", subject: "user:usr_1" },
    };

    const written = await forwardingClient().authz.updateRelationships({
      updates: [update],
      idempotencyKey: "msg_1",
    });
    const deleted = await forwardingClient().authz.deleteRelationships({
      resourceType: "mcp_gateway/server",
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
      "filter[resourceType]": "mcp_gateway/server",
      "filter[resourceId]": "srv_1",
    });
  });

  it("maps JSON:API errors to FundusError", async () => {
    platform.answer(EVALUATIONS, () => ({
      status: 403,
      body: {
        errors: [
          {
            status: "403",
            code: "permission_not_held",
            title: "Forbidden",
            detail: "platform.view_access is needed.",
          },
        ],
      },
    }));

    const error = await rejectionOf(
      forwardingClient().authz.check({
        resource: "mcp_gateway/server:srv_1",
        permission: "call",
        subject: "user:usr_2",
      }),
    );

    expect(error).toMatchObject({
      code: "permission_not_held",
      status: 403,
      message: "platform.view_access is needed.",
      details: { errors: [{ code: "permission_not_held", detail: "platform.view_access is needed." }] },
    });
  });

  it("maps a rate limit with Retry-After", async () => {
    platform.answer(EVALUATIONS, () => ({ status: 429, headers: { "retry-after": "7" } }));

    const error = await rejectionOf(forwardingClient().authz.check({ resource: "a:b", permission: "c" }));

    expect(error).toMatchObject({ code: "rate_limited", status: 429, details: { retryAfter: 7 } });
  });

  it("maps a success answer that is not JSON to FundusError", async () => {
    platform.answer(EVALUATIONS, () => ({
      status: 200,
      body: "<html>proxy</html>",
      headers: { "content-type": "text/html" },
    }));

    const error = await rejectionOf(forwardingClient().authz.check({ resource: "a:b", permission: "c" }));

    expect(error).toMatchObject({ code: "internal", status: 502 });
  });

  it("fails with unavailable when the platform cannot be reached", async () => {
    const unreachable = `http://127.0.0.1:1`;
    const offline = createPlatformClient({
      platformUrl: unreachable,
      transport: forwardedJwt(jwt({ iss: `${unreachable}/`, tenantId: "ten_A1" })),
    });

    const error = await rejectionOf(offline.authz.check({ resource: "a:b", permission: "c" }));

    expect(error).toMatchObject({ code: "unavailable", status: 503 });
  });
});

describe("events", () => {
  /** An outbox event of tenant `ten_A1`. */
  const event: DeliverableEvent = {
    ...createEvent({
      type: "mcp_gateway.virtual_server.created",
      source: "fundus-mcp-gateway",
      tenantId: "ten_A1",
      actor: { type: "user", id: "usr_1" },
      data: { virtualServerId: "vsv_1" },
    }),
    actor: { type: "user", id: "usr_1", displayName: "Ada" },
  };

  it("delivers an event as a JSON:API document", async () => {
    platform.answer(EVENTS, () => ({
      status: 201,
      body: { data: { type: "events", id: event.id, attributes: {} } },
    }));

    expect(await productClient().events.publish({ ...event, audience: [{ kind: "tenant" }] })).toEqual({
      status: "created",
    });

    const [request] = requestsTo(EVENTS);
    expect(request?.headers["content-type"]).toBe("application/vnd.api+json");
    expect(bearerClaims(request)).toMatchObject({ tenantId: "ten_A1", sub: "product:mcp-gateway" });
    expect(JSON.parse(request?.body ?? "")).toEqual({
      data: {
        type: "events",
        id: event.id,
        attributes: {
          type: "mcp_gateway.virtual_server.created",
          actor: { type: "user", id: "usr_1" },
          occurredAt: event.occurredAt,
          data: { virtualServerId: "vsv_1" },
          audience: [{ kind: "tenant" }],
        },
      },
    });
  });

  it("keeps the marker of a pseudonymous actor", async () => {
    platform.answer(EVENTS, () => ({
      status: 201,
      body: { data: { type: "events", id: event.id, attributes: {} } },
    }));
    const actor = { type: "user" as const, id: "psn_0a1b2c3d4e5f6g7h8j9k0m1n2p", pseudonymous: true };

    await productClient().events.publish({ ...event, actor });

    const [request] = requestsTo(EVENTS);
    expect(JSON.parse(request?.body ?? "").data.attributes.actor).toEqual(actor);
  });

  it("recognises a retried delivery", async () => {
    platform.answer(EVENTS, () => ({
      status: 200,
      body: { data: { type: "events", id: event.id, attributes: {} } },
    }));

    expect(await productClient().events.publish(event)).toEqual({ status: "alreadyAccepted" });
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
    const credentials: PlatformCredential[] = ["ten_A1", "ten_B2"].map((tenantId) => ({
      token: jwt({ iss: `${platform.url}/`, tenantId }),
      issuer: `${platform.url}/`,
      tenantId,
    }));
    const client = createPlatformClient({
      platformUrl: platform.url,
      transport: { credential: async () => credentials.shift() ?? credentials[0]!, renew: () => {} },
    });

    expect((await rejectionOf(client.events.publish(event))).code).toBe("forbidden");
    expect(requestsTo(EVENTS).map((request) => bearerClaims(request).tenantId)).toEqual(["ten_A1"]);
  });

  it("refuses an event of another tenant before sending it", async () => {
    const error = await rejectionOf(productClient().events.publish({ ...event, tenantId: "ten_B2" }));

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
        ? { status: 200, body: { data: [resource("users", "usr_3")], links: { next: null } } }
        : {
            status: 200,
            body: {
              data: [
                resource("users", "usr_1", { displayName: "Ada", status: "active" }),
                resource("users", "usr_2"),
              ],
              links: { next: `${ORGANIZATION}/users?page%5Bafter%5D=c2&page%5Bsize%5D=2` },
            },
          },
    );

    const users = await collect(
      forwardingClient().users.list({
        filter: { status: ["active", "deactivated"], search: "ad", managedBy: [null, "con_1"] },
        sort: "-createdAt",
        pageSize: 2,
      }),
    );

    expect(users).toEqual([
      { id: "usr_1", displayName: "Ada", status: "active" },
      { id: "usr_2" },
      { id: "usr_3" },
    ]);
    const [first, second] = requestsTo(`${ORGANIZATION}/users`);
    expect(Object.fromEntries(first?.url.searchParams ?? [])).toEqual({
      "filter[status]": "active,deactivated",
      "filter[search]": "ad",
      "filter[managedBy]": "null,con_1",
      sort: "-createdAt",
      "page[size]": "2",
    });
    expect(second?.url.searchParams.get("page[after]")).toBe("c2");
    expect(first?.headers.accept).toBe("application/vnd.api+json");
    expect(bearerClaims(first)).toMatchObject({ tenantId: "ten_A1" });
  });

  it("reads one page and the cursor of the next", async () => {
    platform.answer(`${ORGANIZATION}/teams`, () => ({
      status: 200,
      body: { data: [resource("teams", "tea_1", { name: "Platform" })], links: { next: "?page[after]=c9" } },
    }));

    const page = await forwardingClient().teams.page({ after: "c1" });

    expect(page).toEqual({ items: [{ id: "tea_1", name: "Platform" }], after: "c9" });
    expect(requestsTo(`${ORGANIZATION}/teams`)[0]?.url.searchParams.get("page[after]")).toBe("c1");
  });

  it("gets one resource of every kind by its id", async () => {
    const kinds = [
      ["users", "usr_1"],
      ["teams", "tea_1"],
      ["service-accounts", "sac_1"],
      ["applications", "app_1"],
      ["permissions", "mcp-gateway.use"],
      ["roles", "rol_1"],
    ] as const;
    for (const [type, id] of kinds) {
      platform.answer(`${ORGANIZATION}/${type}/${id}`, () => ({
        status: 200,
        body: { data: resource(type, id, { name: type }) },
      }));
    }
    const client = forwardingClient();

    const read = await Promise.all([
      client.users.get("usr_1"),
      client.teams.get("tea_1"),
      client.serviceAccounts.get("sac_1"),
      client.applications.get("app_1"),
      client.permissions.get("mcp-gateway.use"),
      client.roles.get("rol_1"),
    ]);

    expect(read).toEqual(kinds.map(([type, id]) => ({ id, name: type })));
  });

  it("lists service accounts, applications, permissions and roles", async () => {
    for (const type of ["service-accounts", "applications", "permissions", "roles"]) {
      platform.answer(`${ORGANIZATION}/${type}`, () => ({
        status: 200,
        body: { data: [resource(type, `${type}_1`)] },
      }));
    }
    const client = forwardingClient();

    const lists = await Promise.all([
      collect(client.serviceAccounts.list({ filter: { owner: ["usr_1"] } })),
      collect(client.applications.list({ filter: { status: ["active"] } })),
      collect(client.permissions.list({ filter: { namespace: ["mcp_gateway"] } })),
      collect(client.roles.list({ filter: { builtIn: ["none"], permission: ["mcp-gateway.use"] } })),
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
    platform.answer(`${ORGANIZATION}/teams/tea_1/relationships/members`, () => ({
      status: 200,
      body: {
        data: [
          { type: "users", id: "usr_1" },
          { type: "service-accounts", id: "sac_1" },
        ],
      },
    }));
    platform.answer(`${ORGANIZATION}/roles/rol_1/relationships/assignees`, () => ({
      status: 200,
      body: {
        data: [
          { type: "teams", id: "tea_1", meta: { includeSubteams: true, assignedAt: "2026-12-01T00:00:00Z" } },
        ],
      },
    }));
    platform.answer(`${ORGANIZATION}/permissions/mcp-gateway.use/relationships/assignees`, () => ({
      status: 200,
      body: { data: [{ type: "users", id: "usr_2" }] },
    }));
    const client = forwardingClient();

    expect(await collect(client.teams.members("tea_1"))).toEqual([
      { type: "users", id: "usr_1" },
      { type: "service-accounts", id: "sac_1" },
    ]);
    expect(await collect(client.roles.assignees("rol_1"))).toEqual([
      { type: "teams", id: "tea_1", includeSubteams: true, assignedAt: "2026-12-01T00:00:00Z" },
    ]);
    expect((await client.permissions.assigneesPage("mcp-gateway.use", { pageSize: 10 })).items).toEqual([
      { type: "users", id: "usr_2", includeSubteams: false },
    ]);
  });

  it("refuses an empty id and filter values that would change the filter", async () => {
    const client = forwardingClient();

    expect((await rejectionOf(client.users.get(""))).code).toBe("bad_request");
    expect((await rejectionOf(client.users.page({ filter: { email: ["a@x.test,b@x.test"] } }))).code).toBe(
      "bad_request",
    );
    expect((await rejectionOf(client.teams.page({ filter: { id: [] } }))).code).toBe("bad_request");
    expect((await rejectionOf(client.roles.assigneesPage(""))).code).toBe("bad_request");
    expect(platform.requests).toHaveLength(0);
  });

  it("refuses a resource of another type and maps errors to FundusError", async () => {
    platform.answer(`${ORGANIZATION}/users/usr_1`, () => ({
      status: 200,
      body: { data: resource("teams", "usr_1") },
    }));
    platform.answer(`${ORGANIZATION}/applications/app_1`, () => ({
      status: 404,
      body: {
        errors: [{ status: "404", code: "not_found", detail: "No such application." }],
      },
    }));
    const client = forwardingClient();

    expect(await rejectionOf(client.users.get("usr_1"))).toMatchObject({ code: "internal", status: 502 });
    expect(await rejectionOf(client.applications.get("app_1"))).toMatchObject({
      code: "not_found",
      status: 404,
    });
  });
});

describe("organization answers and inputs", () => {
  it("refuses ids that would change the route and blank filter values", async () => {
    const client = forwardingClient();

    for (const id of [".", "..", "usr_1/x", "usr_1?x", " usr_1"]) {
      expect((await rejectionOf(client.users.get(id))).code).toBe("bad_request");
    }
    expect((await rejectionOf(client.permissions.get("../x"))).code).toBe("bad_request");
    expect((await rejectionOf(client.teams.page({ filter: { id: [" "] } }))).code).toBe("bad_request");
    expect((await rejectionOf(client.users.page({ filter: { search: "  " } }))).code).toBe("bad_request");
    const withHole: string[] = ["usr_1"];
    withHole[2] = "usr_2";
    expect((await rejectionOf(client.users.page({ filter: { id: withHole } }))).code).toBe("bad_request");
    expect(
      (await rejectionOf(client.users.page({ filter: { "id]=x&filter[status": ["a"] } as never }))).code,
    ).toBe("bad_request");
    expect(platform.requests).toHaveLength(0);
  });

  it("refuses a resource without attributes and malformed next links", async () => {
    platform.answer(`${ORGANIZATION}/users/usr_1`, () => ({
      status: 200,
      body: { data: { type: "users", id: "usr_1" } },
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
    const client = forwardingClient();

    expect(await rejectionOf(client.users.get("usr_1"))).toMatchObject({ code: "internal", status: 502 });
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
        data: [resource("roles", "rol_1")],
        links: { next: `?page[after]=${request.url.searchParams.get("page[after]") === "c1" ? "c2" : "c1"}` },
      },
    }));

    const error = await rejectionOf(collect(forwardingClient().roles.list()));

    expect(error).toMatchObject({ code: "internal", status: 502 });
    expect(requestsTo(`${ORGANIZATION}/roles`)).toHaveLength(3);
  });
});

describe("service account management", () => {
  const ACCOUNTS = `${ORGANIZATION}/service-accounts`;
  const ACCOUNT = `${ACCOUNTS}/sac_1`;
  /** The account as the platform keeps it, with its owner linked. */
  const attributes = { name: "ci", status: "active", updatedAt: "2026-12-01T10:00:00Z" };
  const stored = {
    ...resource("service-accounts", "sac_1", attributes),
    relationships: { owner: { data: { type: "users", id: "usr_1" } } },
  };
  /** The account as the client read it. */
  const read = {
    id: "sac_1",
    name: "ci",
    status: "active",
    updatedAt: "2026-12-01T10:00:00Z",
    ownerId: "usr_1",
  } as const;

  it("creates an account with its owner as JSON:API and reads the owner back", async () => {
    platform.answer(ACCOUNTS, () => ({ status: 201, body: { data: stored } }));

    const created = await forwardingClient().serviceAccounts.create({
      name: "ci",
      ownerId: "usr_1",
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
        relationships: { owner: { data: { type: "users", id: "usr_1" } } },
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
    const client = forwardingClient();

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
      data: { type: "service-accounts", id: "sac_1", attributes: { status: "suspended" } },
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
    const client = forwardingClient();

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

    expect(await rejectionOf(forwardingClient().serviceAccounts.delete(read))).toMatchObject({
      code: "precondition_failed",
      status: 412,
    });
    expect(requestsTo(ACCOUNT).map((request) => request.method)).toEqual(["GET"]);
  });

  it("lists, creates and revokes tokens and returns the secret once", async () => {
    platform.answer(`${ACCOUNT}/tokens`, (request) =>
      request.method === "POST"
        ? {
            status: 201,
            body: {
              data: resource("api-tokens", "tok_1", { name: "deploy" }),
              meta: { secret: "fat_secret" },
            },
          }
        : {
            status: 200,
            body: { data: [resource("api-tokens", "tok_1", { name: "deploy", lastUsedAt: null })] },
          },
    );
    platform.answer(`${ACCOUNT}/tokens/tok_1`, () => ({ status: 204 }));
    const tokens = forwardingClient().serviceAccounts.tokens;

    const created = await tokens.create({ serviceAccountId: "sac_1", name: "deploy" });
    const listed = await collect(tokens.list("sac_1"));
    await tokens.revoke({ serviceAccountId: "sac_1", tokenId: "tok_1" });

    expect(created).toEqual({ token: { id: "tok_1", name: "deploy" }, secret: "fat_secret" });
    expect(listed).toEqual([{ id: "tok_1", name: "deploy", lastUsedAt: null }]);
    expect(JSON.parse(requestsTo(`${ACCOUNT}/tokens`)[0]?.body ?? "")).toEqual({
      data: { type: "api-tokens", attributes: { name: "deploy" } },
    });
    expect(requestsTo(`${ACCOUNT}/tokens/tok_1`)[0]?.method).toBe("DELETE");
  });

  it("refuses a created token without its secret", async () => {
    platform.answer(`${ACCOUNT}/tokens`, () => ({
      status: 201,
      body: { data: resource("api-tokens", "tok_1", { name: "deploy" }) },
    }));

    expect(
      await rejectionOf(
        forwardingClient().serviceAccounts.tokens.create({ serviceAccountId: "sac_1", name: "x" }),
      ),
    ).toMatchObject({ code: "internal", status: 502 });
  });

  it("reads, gives and takes away roles and permissions", async () => {
    platform.answer(`${ACCOUNT}/relationships/roles`, (request) =>
      request.method === "GET"
        ? {
            status: 200,
            body: { data: [{ type: "roles", id: "rol_1", meta: { assignedAt: "2026-12-01T10:00:00Z" } }] },
          }
        : { status: 204 },
    );
    platform.answer(`${ACCOUNT}/relationships/permissions`, (request) =>
      request.method === "GET"
        ? { status: 200, body: { data: [{ type: "permissions", id: "mcp-gateway.use" }] } }
        : { status: 204 },
    );
    const accounts = forwardingClient().serviceAccounts;

    expect(await accounts.roles("sac_1")).toEqual([{ id: "rol_1", assignedAt: "2026-12-01T10:00:00Z" }]);
    expect(await accounts.permissions("sac_1")).toEqual([{ id: "mcp-gateway.use" }]);
    await accounts.addRoles({ serviceAccountId: "sac_1", ids: ["rol_2"] });
    await accounts.removePermissions({ serviceAccountId: "sac_1", ids: ["mcp-gateway.use"] });

    const [, addRoles] = requestsTo(`${ACCOUNT}/relationships/roles`);
    expect(addRoles?.method).toBe("POST");
    expect(JSON.parse(addRoles?.body ?? "")).toEqual({ data: [{ type: "roles", id: "rol_2" }] });
    const [, removePermissions] = requestsTo(`${ACCOUNT}/relationships/permissions`);
    expect(removePermissions?.method).toBe("DELETE");
    expect(JSON.parse(removePermissions?.body ?? "")).toEqual({
      data: [{ type: "permissions", id: "mcp-gateway.use" }],
    });
  });

  it("refuses empty or malformed ids before anything is sent", async () => {
    const accounts = forwardingClient().serviceAccounts;

    expect((await rejectionOf(accounts.addRoles({ serviceAccountId: "sac_1", ids: [] }))).code).toBe(
      "bad_request",
    );
    expect(
      (await rejectionOf(accounts.addPermissions({ serviceAccountId: "sac_1", ids: ["../x"] }))).code,
    ).toBe("bad_request");
    expect(
      (await rejectionOf(accounts.tokens.revoke({ serviceAccountId: "sac_1", tokenId: "../x" }))).code,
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
      subscription: { data: { type: "webhook-subscriptions", id: "whs_1" } },
      redeliveryOf: { data: redeliveryOf === null ? null : { type: "webhook-deliveries", id: redeliveryOf } },
    },
  };
}

describe("webhooks", () => {
  it("creates a subscription and returns its secret and etag", async () => {
    platform.answer(`${WEBHOOKS}/subscriptions`, () => ({
      status: 201,
      headers: { etag: '"v1"' },
      body: {
        data: {
          type: "webhook-subscriptions",
          id: "whs_1",
          attributes: { url: "https://siem.test/in", status: "active" },
        },
        meta: { secret: "whsec_abc" },
      },
    }));

    const created = await forwardingClient().webhookSubscriptions.create({
      url: "https://siem.test/in",
      eventTypes: ["mcp_gateway.*"],
      description: "SIEM",
    });

    expect(created).toEqual({
      subscription: { id: "whs_1", url: "https://siem.test/in", status: "active", etag: '"v1"' },
      secret: "whsec_abc",
    });
    const [sent] = requestsTo(`${WEBHOOKS}/subscriptions`);
    expect(sent?.method).toBe("POST");
    expect(sent?.headers["content-type"]).toBe("application/vnd.api+json");
    // Never keyed: the platform would keep the secret to replay the answer.
    expect(sent?.headers["idempotency-key"]).toBeUndefined();
    expect(JSON.parse(sent?.body ?? "")).toEqual({
      data: {
        type: "webhook-subscriptions",
        attributes: { url: "https://siem.test/in", eventTypes: ["mcp_gateway.*"], description: "SIEM" },
      },
    });
  });

  it("changes and deletes a subscription with If-Match", async () => {
    platform.answer(`${WEBHOOKS}/subscriptions/whs_1`, (request) =>
      request.method === "DELETE"
        ? { status: 204 }
        : {
            status: 200,
            headers: { etag: '"v2"' },
            body: {
              data: { type: "webhook-subscriptions", id: "whs_1", attributes: { status: "disabled" } },
            },
          },
    );
    const client = forwardingClient();

    const updated = await client.webhookSubscriptions.update("whs_1", { etag: '"v1"', status: "disabled" });
    await client.webhookSubscriptions.delete("whs_1", { etag: '"v2"' });

    expect(updated).toEqual({ id: "whs_1", status: "disabled", etag: '"v2"' });
    const [patch, remove] = requestsTo(`${WEBHOOKS}/subscriptions/whs_1`);
    expect([patch?.method, patch?.headers["if-match"]]).toEqual(["PATCH", '"v1"']);
    expect(JSON.parse(patch?.body ?? "")).toEqual({
      data: { type: "webhook-subscriptions", id: "whs_1", attributes: { status: "disabled" } },
    });
    expect([remove?.method, remove?.headers["if-match"]]).toEqual(["DELETE", '"v2"']);
  });

  it("rotates the secret and refuses an answer without the secret or the etag", async () => {
    let answer: StubAnswer = {
      status: 200,
      headers: { etag: '"v3"' },
      body: {
        data: { type: "webhook-subscriptions", id: "whs_1", attributes: {} },
        meta: { secret: "whsec_new" },
      },
    };
    platform.answer(`${WEBHOOKS}/subscriptions/whs_1/rotate-secret`, () => answer);
    const client = forwardingClient();

    expect(await client.webhookSubscriptions.rotateSecret("whs_1")).toEqual({
      subscription: { id: "whs_1", etag: '"v3"' },
      secret: "whsec_new",
    });
    answer = { ...answer, body: { data: { type: "webhook-subscriptions", id: "whs_1", attributes: {} } } };
    expect(await rejectionOf(client.webhookSubscriptions.rotateSecret("whs_1"))).toMatchObject({
      code: "internal",
      status: 502,
    });
    platform.answer(`${WEBHOOKS}/subscriptions/whs_1`, () => ({
      status: 200,
      body: { data: { type: "webhook-subscriptions", id: "whs_1", attributes: {} } },
    }));
    expect((await rejectionOf(client.webhookSubscriptions.get("whs_1"))).status).toBe(502);
  });

  it("lists the deliveries of a subscription with their subscription and redelivers one", async () => {
    platform.answer(`${WEBHOOKS}/deliveries`, () => ({
      status: 200,
      body: { data: [delivery("whd_2", { status: "succeeded", attempts: 1, responseStatus: 204 }, "whd_1")] },
    }));
    platform.answer(`${WEBHOOKS}/deliveries/whd_2/redeliver`, () => ({
      status: 201,
      headers: { etag: '"d3"' },
      body: { data: delivery("whd_3", { status: "pending", attempts: 0 }, "whd_2") },
    }));
    const client = forwardingClient();

    const page = await client.webhookDeliveries.page({ filter: { subscription: ["whs_1"] } });
    const redelivery = await client.webhookDeliveries.redeliver("whd_2");

    expect(page.items).toEqual([
      {
        id: "whd_2",
        status: "succeeded",
        attempts: 1,
        responseStatus: 204,
        subscriptionId: "whs_1",
        redeliveryOf: "whd_1",
      },
    ]);
    expect(redelivery).toEqual({
      id: "whd_3",
      status: "pending",
      attempts: 0,
      subscriptionId: "whs_1",
      redeliveryOf: "whd_2",
    });
    expect(requestsTo(`${WEBHOOKS}/deliveries`)[0]?.url.searchParams.get("filter[subscription]")).toBe(
      "whs_1",
    );
    expect(requestsTo(`${WEBHOOKS}/deliveries/whd_2/redeliver`)[0]?.method).toBe("POST");
  });

  it("maps a refused redelivery to FundusError and refuses ids that are none", async () => {
    platform.answer(`${WEBHOOKS}/deliveries/whd_1/redeliver`, () => ({
      status: 409,
      body: { errors: [{ status: "409", code: "subscription_disabled", detail: "Disabled." }] },
    }));
    const client = forwardingClient();

    expect(await rejectionOf(client.webhookDeliveries.redeliver("whd_1"))).toMatchObject({
      code: "subscription_disabled",
      status: 409,
    });
    expect((await rejectionOf(client.webhookSubscriptions.delete("../x", { etag: '"v"' }))).code).toBe(
      "bad_request",
    );
    expect(requestsTo(`${WEBHOOKS}/subscriptions/../x`)).toHaveLength(0);
  });
});

describe("module fetch", () => {
  it("sends requests through the module's fetch without a bearer token", async () => {
    platform.answer(`${ORGANIZATION}/users/usr_1`, () => ({
      status: 200,
      body: { data: resource("users", "usr_1") },
    }));
    allowEverything();
    const { client, sent } = moduleClient();

    await client.users.get("usr_1");
    await client.authz.check({ resource: "mcp_gateway/server:srv_1", permission: "call" });

    expect(sent.map((request) => request.redirect)).toEqual(["error", "error"]);
    expect(
      platform.requests.map((request) => [request.headers.authorization, request.headers.cookie]),
    ).toEqual([
      [undefined, "session=s"],
      [undefined, "session=s"],
    ]);
  });

  it("passes a FundusError of the module's fetch through unchanged", async () => {
    const thrown = new FundusError("server_exists", "A server with this name exists.", { status: 409 });
    const client = createPlatformClient({
      platformUrl: platform.url,
      transport: moduleFetch(() => Promise.reject(thrown)),
    });

    const error = await rejectionOf(client.users.get("usr_1"));

    expect(error).toBe(thrown);
  });

  it("keeps a FundusError of another copy of @funduslabs/core, as a federated host throws it", async () => {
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

    const error = await rejectionOf(client.users.get("usr_1"));

    expect(error).toMatchObject({
      code: "server_exists",
      message: "A server with this name exists.",
      status: 409,
      details: { errors: [{ code: "server_exists" }] },
      cause: thrown,
    });
  });

  it("does not deliver events from the browser", async () => {
    const { client } = moduleClient();
    const event: DeliverableEvent = {
      ...createEvent({
        type: "mcp_gateway.virtual_server.created",
        source: "fundus-mcp-gateway",
        tenantId: "ten_A1",
        actor: { type: "user", id: "usr_1" },
        data: { virtualServerId: "vsv_1" },
      }),
      actor: { type: "user", id: "usr_1" },
    };

    expect((await rejectionOf(client.events.publish(event))).code).toBe("forbidden");
    expect((await rejectionOf(client.events.publish({ ...event, tenantId: undefined } as never))).code).toBe(
      "bad_request",
    );
    expect(platform.requests).toHaveLength(0);
  });
});
