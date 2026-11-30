import { generateKeyPair, exportJWK, SignJWT } from "jose";
import { createLogger, FundusError, type LogEntry } from "@fundusstack/core";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import {
  accessLogMiddleware,
  applySparseFieldsets,
  assertIfMatch,
  compileRoutes,
  computeEtag,
  createCollectionDocument,
  createDispatcher,
  createIdempotencyMiddleware,
  createMemoryIdempotencyStore,
  createRequestContext,
  decodeCursor,
  encodeCursor,
  errorMiddleware,
  formatTraceparent,
  matchRoute,
  type Middleware,
  type OperationDefinition,
  parseSort,
  readBearerToken,
  readCookie,
  requestIdMiddleware,
  routeNotFoundMiddleware,
  runPipeline,
  serializeCookie,
  type ServerApplication,
  type ServerRequestContext,
  systemEndpointsMiddleware,
  type ValidatedHandler,
  verifyJwtOfIssuer,
} from "./index.ts";

const SERVERS = ["https://{tenantHost}/api/demo/v1"];

const resourceDocument = z.object({ data: z.object({ type: z.string(), id: z.string() }) });

/** A small route table, as the contract generator would write it. */
const operations = {
  getThing: {
    operationId: "getThing",
    method: "GET",
    path: "/things/{id}",
    servers: SERVERS,
    tags: ["things"],
    permission: "member",
    events: [],
    security: [],
    pathParameters: z.object({ id: z.string().regex(/^thg_\w+$/u) }),
    queryParameters: z.object({ "fields[things]": z.string().optional() }),
    responses: {
      "200": { contentType: "application/vnd.api+json", schema: resourceDocument, headers: ["ETag"] },
      "404": { contentType: "application/vnd.api+json", headers: [] },
    },
  },
  getMine: {
    operationId: "getMine",
    method: "GET",
    path: "/things/mine",
    servers: SERVERS,
    tags: ["things"],
    permission: "member",
    events: [],
    security: [],
    responses: { "200": { contentType: "application/vnd.api+json", schema: resourceDocument, headers: [] } },
  },
  createThing: {
    operationId: "createThing",
    method: "POST",
    path: "/things",
    servers: SERVERS,
    tags: ["things"],
    permission: "member",
    events: ["thing.created"],
    security: [],
    headerParameters: z.object({ "idempotency-key": z.string().optional() }),
    requestBody: {
      contentType: "application/vnd.api+json",
      requirement: "required",
      schema: z.object({
        data: z.object({ type: z.literal("things"), attributes: z.object({ name: z.string() }) }),
      }),
    },
    responses: { "201": { contentType: "application/vnd.api+json", schema: resourceDocument, headers: [] } },
  },
  getFile: {
    operationId: "getFile",
    method: "GET",
    path: "/files/{filePath}",
    servers: SERVERS,
    tags: ["files"],
    permission: "member",
    events: [],
    security: [],
    responses: {},
  },
} as const satisfies Record<string, OperationDefinition>;

/** The application of the tests and the log entries it wrote. */
function createApplication(): { readonly application: ServerApplication; readonly entries: LogEntry[] } {
  const entries: LogEntry[] = [];
  return {
    entries,
    application: {
      logger: createLogger({ level: "debug", sink: (entry) => entries.push(entry) }),
      build: { name: "demo", version: "1.0.0", apiVersions: ["v1"] },
      routes: compileRoutes(operations),
      readinessChecks: [{ name: "database", check: async () => {} }],
      idempotencyStore: createMemoryIdempotencyStore(),
      server: { validateResponses: true, trustedProxies: [] },
    },
  };
}

let created = 0;
const handlers: Readonly<Record<string, ValidatedHandler>> = {
  getThing: async (_context, input) => {
    const { path } = input as { readonly path: { readonly id: string } };
    if (path.id === "thg_missing") throw new FundusError("not_found", "No such thing.", { status: 404 });
    return { status: 200, document: { data: { type: "things", id: path.id } } };
  },
  getMine: async () => ({ status: 200, document: { data: { type: "things", id: "thg_mine" } } }),
  createThing: async () => {
    created += 1;
    return { status: 201, document: { data: { type: "things", id: `thg_${created}` } } };
  },
  getFile: async () => ({ status: 200 }),
};

const middlewares: readonly Middleware[] = [
  requestIdMiddleware,
  accessLogMiddleware,
  errorMiddleware,
  systemEndpointsMiddleware,
  routeNotFoundMiddleware,
  createIdempotencyMiddleware<ServerRequestContext>({
    scopeOf: (context) => context.clientAddress,
    retentionOf: () => 60_000,
  }),
];

/** Sends a request through the whole pipeline. */
async function send(application: ServerApplication, request: Request): Promise<Response> {
  return runPipeline(createRequestContext(application, request), {
    middlewares,
    terminal: createDispatcher({ handlers }),
  });
}

const base = "https://acme.demo.test/api/demo/v1";

/** A `POST /things` with the `Idempotency-Key` `key-1`. */
function post(body: string, contentType = "application/vnd.api+json"): Request {
  return new Request(`${base}/things`, {
    method: "POST",
    headers: { "content-type": contentType, "idempotency-key": "key-1" },
    body,
  });
}

describe("routing", () => {
  it("matches literal segments before parameters and takes the rest of the path", () => {
    const routes = compileRoutes(operations);
    const mine = matchRoute({ routes, method: "GET", pathname: "/api/demo/v1/things/mine" });
    expect(mine.kind === "matched" && mine.route.operation.operationId).toBe("getMine");
    const file = matchRoute({ routes, method: "GET", pathname: "/api/demo/v1/files/a/b%20c.txt" });
    expect(file.kind === "matched" && file.pathParameters).toEqual({ filePath: "a/b c.txt" });
    expect(matchRoute({ routes, method: "DELETE", pathname: "/api/demo/v1/things" })).toEqual({
      kind: "methodNotAllowed",
      allowedMethods: ["POST"],
    });
    expect(matchRoute({ routes, method: "GET", pathname: "/elsewhere" })).toEqual({ kind: "notFound" });
  });
});

describe("the pipeline", () => {
  it("answers a valid request with the document, an ETag, the request id and the trace", async () => {
    const { application, entries } = createApplication();
    const response = await send(
      application,
      new Request(`${base}/things/thg_1`, {
        headers: { "x-request-id": "req-abc", traceparent: `00-${"a".repeat(32)}-${"b".repeat(16)}-01` },
      }),
    );
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("application/vnd.api+json");
    expect(response.headers.get("etag")).toBe(computeEtag({ type: "things", id: "thg_1" }));
    expect(response.headers.get("x-request-id")).toBe("req-abc");
    expect(response.headers.get("traceresponse")).toMatch(
      new RegExp(`^00-${"a".repeat(32)}-[0-9a-f]{16}-01$`, "u"),
    );
    expect(await response.json()).toEqual({ data: { type: "things", id: "thg_1" } });
    expect(entries.find((entry) => entry.msg === "request")).toMatchObject({
      status: 200,
      operationId: "getThing",
      requestId: "req-abc",
    });
  });

  it("writes errors as JSON:API error documents", async () => {
    const { application } = createApplication();
    const missing = await send(application, new Request(`${base}/things/thg_missing`));
    expect(missing.status).toBe(404);
    const document = (await missing.json()) as { readonly errors: readonly Record<string, unknown>[] };
    expect(document.errors[0]).toMatchObject({ status: "404", code: "not_found", title: "Not Found" });
    expect((await send(application, new Request(`${base}/things/nonsense`))).status).toBe(404);
    const unknown = await send(application, new Request(`${base}/things/thg_1?colour=red`));
    expect(unknown.status).toBe(400);
    expect(await unknown.json()).toMatchObject({ errors: [{ source: { parameter: "colour" } }] });
    const notAcceptable = await send(
      application,
      new Request(`${base}/things/thg_1`, { headers: { accept: "text/html" } }),
    );
    expect(notAcceptable.status).toBe(406);
    const wrongMethod = await send(application, new Request(`${base}/things`, { method: "DELETE" }));
    expect(wrongMethod.status).toBe(405);
    expect(wrongMethod.headers.get("allow")).toBe("POST");
  });

  it("validates the body and replays a request with the same Idempotency-Key", async () => {
    const { application } = createApplication();
    const body = JSON.stringify({ data: { type: "things", attributes: { name: "A" } } });
    expect((await send(application, post(body, "application/json"))).status).toBe(415);
    expect((await send(application, post("{"))).status).toBe(400);
    const first = await send(application, post(body));
    const second = await send(application, post(body));
    expect(first.status).toBe(201);
    expect(await second.json()).toEqual(await first.json());
    const reused = await send(
      application,
      post(JSON.stringify({ data: { type: "things", attributes: { name: "B" } } })),
    );
    expect(reused.status).toBe(422);
  });

  it("answers health and version outside the API document", async () => {
    const { application } = createApplication();
    const ready = await send(application, new Request("https://acme.demo.test/health/ready"));
    expect(ready.status).toBe(200);
    expect(await ready.json()).toEqual({ status: "pass", checks: { database: [{ status: "pass" }] } });
    const version = await send(application, new Request("https://acme.demo.test/version"));
    expect(await version.json()).toEqual({ name: "demo", version: "1.0.0", apiVersions: ["v1"] });
  });

  it("refuses an undocumented handler result when responses are validated", async () => {
    const { application, entries } = createApplication();
    const response = await runPipeline(
      createRequestContext(application, new Request(`${base}/things/mine`)),
      {
        middlewares: [errorMiddleware],
        terminal: createDispatcher({ handlers: { getMine: async () => ({ status: 202 }) } }),
      },
    );
    expect(response.status).toBe(500);
    expect(entries.some((entry) => entry.msg === "Handler returned an undocumented status")).toBe(true);
  });
});

describe("JSON:API helpers", () => {
  it("round-trips cursors and parses sort", () => {
    expect(decodeCursor(encodeCursor(["2026-01-01", "usr_1"]), "page[after]")).toEqual([
      "2026-01-01",
      "usr_1",
    ]);
    expect(() => decodeCursor("%%%", "page[after]")).toThrow(FundusError);
    expect(parseSort({ value: "-createdAt,name", allowed: ["createdAt", "name"] })).toEqual([
      { field: "createdAt", direction: "descending" },
      { field: "name", direction: "ascending" },
    ]);
  });

  it("builds collection documents and sparse fieldsets", () => {
    const document = createCollectionDocument({
      resources: [{ type: "things", id: "thg_1" }],
      url: new URL(`${base}/things?page[size]=1`),
      nextCursor: "abc",
    });
    expect(document.links.next).toContain("page%5Bafter%5D=abc");
    expect(document.links.prev).toBeNull();
    expect(
      applySparseFieldsets({
        resource: { type: "things", id: "thg_1", attributes: { name: "A", colour: "red" } },
        fieldsets: { things: ["name"] },
      }).attributes,
    ).toEqual({ name: "A" });
  });

  it("checks If-Match against the current ETag", () => {
    const etag = computeEtag({ type: "things", id: "thg_1" });
    expect(() => assertIfMatch({ ifMatch: etag, currentEtag: etag })).not.toThrow();
    expect(() => assertIfMatch({ ifMatch: '"other"', currentEtag: etag })).toThrow(
      expect.objectContaining({ status: 412 }),
    );
  });
});

describe("HTTP helpers", () => {
  it("reads and writes cookies, bearer tokens and trace parents", () => {
    const request = new Request(base, {
      headers: { cookie: "a=1; fundus_session=x%20y", authorization: "Bearer abc.def" },
    });
    expect(readCookie(request, "fundus_session")).toBe("x y");
    expect(readCookie(request, "missing")).toBeUndefined();
    expect(readBearerToken(request)).toBe("abc.def");
    expect(serializeCookie({ name: "s", value: "v", path: "/", maxAgeMs: 60_000, sameSite: "Lax" })).toBe(
      "s=v; Path=/; Max-Age=60; HttpOnly; Secure; SameSite=Lax",
    );
    expect(formatTraceparent({ traceId: "t".repeat(32), spanId: "s".repeat(16), flags: "01" })).toBe(
      `00-${"t".repeat(32)}-${"s".repeat(16)}-01`,
    );
  });
});

describe("verifyJwtOfIssuer", () => {
  it("verifies a token against the JWKS of its issuer and refuses another issuer's key", async () => {
    const { privateKey, publicKey } = await generateKeyPair("RS256");
    const jwk = { ...(await exportJWK(publicKey)), kid: "k1", alg: "RS256" };
    const issuer = "https://acme.platform.test/";
    const documents: Record<string, unknown> = {
      [`${issuer}.well-known/oauth-authorization-server`]: { jwks_uri: `${issuer}.well-known/jwks.json` },
      [`${issuer}.well-known/jwks.json`]: { keys: [jwk] },
    };
    const fetchJson = async (url: URL): Promise<unknown> => documents[url.href];
    const token = await new SignJWT({ tenantId: "ten_1" })
      .setProtectedHeader({ alg: "RS256", kid: "k1" })
      .setIssuer(issuer)
      .setAudience("demo")
      .setExpirationTime("5m")
      .sign(privateKey);
    const verified = await verifyJwtOfIssuer({ token, audience: "demo", fetchJson });
    expect(verified.status === "valid" && verified.claims["tenantId"]).toBe("ten_1");
    const other = await generateKeyPair("RS256");
    const forged = await new SignJWT({})
      .setProtectedHeader({ alg: "RS256", kid: "k1" })
      .setIssuer(issuer)
      .sign(other.privateKey);
    expect((await verifyJwtOfIssuer({ token: forged, fetchJson })).status).toBe("invalid");
    expect(await verifyJwtOfIssuer({ token: "not-a-jwt", fetchJson })).toMatchObject({ status: "invalid" });
  });
});
