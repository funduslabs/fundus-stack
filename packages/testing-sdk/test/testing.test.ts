import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import { syncBuiltinESMExports } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { http, HttpResponse, type RequestHandler } from "msw";
import { setupServer } from "msw/node";
import { describe, expect, it } from "vitest";
import {
  checkApiCoverage,
  createApiCallRecorder,
  resetCoverage,
  saveOpenApiDocument,
} from "@fundusstack/testing-sdk/coverage";
import {
  type IExchangeWorld,
  formatExchange,
  interpolate,
  listedIdsOf,
  readJsonPointer,
  requireLastExchange,
  sendHttpRequest,
  waitUntil,
} from "@fundusstack/testing-sdk/steps";
import { findFreePort, postgresUrl } from "@fundusstack/testing-sdk/environment";

/** A Nitro `/_openapi.json` with two operations, Nitro's own path and a carrier. */
const nitroDocument = {
  openapi: "3.1.0",
  paths: {
    "/api/demo/v1/things": {
      get: {
        operationId: "listThings",
        tags: ["things"],
        responses: {
          "200": { description: "OK" },
          "401": { $ref: "#/components/responses/Unauthorized" },
          default: { description: "Error" },
        },
      },
    },
    "/.well-known/oauth-protected-resource/{resourcePath}": {
      get: { operationId: "getResource", tags: ["oidc"], responses: { "200": { description: "OK" } } },
    },
    "/_openapi.json": { get: { tags: ["Internal"], responses: { "200": { description: "OK" } } } },
    "/_openapi/things": { get: { tags: ["Internal"], responses: { "200": { description: "OK" } } } },
  },
  components: {
    responses: {
      Unauthorized: {
        description: "Unauthorized",
        content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } },
      },
    },
    schemas: { Error: { type: "object", required: ["code"], properties: { code: { type: "string" } } } },
  },
};

/**
 * Answers the requests to 127.0.0.1:`port` with `handler` through MSW, which
 * fails on any other request; returns a stop function. `sendHttpRequest`
 * imports `request` from `node:http` by name, so the named exports follow
 * MSW's patch while it runs.
 */
function serveWithMsw(handler: RequestHandler): { readonly stop: () => void } {
  const server = setupServer(handler);
  server.listen({ onUnhandledFrame: "error" });
  syncBuiltinESMExports();
  return {
    stop: () => {
      server.close();
      syncBuiltinESMExports();
    },
  };
}

/** Serves `body` as `/_openapi.json` on a free port and returns the port and a stop function. */
async function serveDocument(body: unknown): Promise<{ readonly port: number; readonly stop: () => void }> {
  const port = await findFreePort();
  const { stop } = serveWithMsw(
    http.get(`http://127.0.0.1:${port}/_openapi.json`, () => HttpResponse.json(body as object)),
  );
  return { port, stop };
}

describe("readJsonPointer and interpolate", () => {
  it("reads values at JSON pointers", () => {
    const document = { data: [{ id: "a/b", "x~y": 1 }] };
    expect(readJsonPointer(document, "/data/0/id")).toBe("a/b");
    expect(readJsonPointer(document, "/data/0/x~0y")).toBe(1);
    expect(readJsonPointer(document, "/data/1/id")).toBeUndefined();
    expect(readJsonPointer(document, "")).toBe(document);
  });

  it("replaces remembered values and fails on unknown names", () => {
    const values = new Map([["user.id", "01900000-0000-7310-8000-000000000000"]]);
    expect(interpolate("/users/{user.id}", values)).toBe("/users/01900000-0000-7310-8000-000000000000");
    expect(() => interpolate("/users/{other}", values)).toThrow('Nothing was remembered as "other"');
  });
});

describe("waitUntil", () => {
  it("returns the first value and times out with the description", async () => {
    let attempts = 0;
    expect(
      await waitUntil(() => (++attempts === 3 ? "done" : undefined), {
        timeoutMs: 1000,
        description: "x",
        intervalMs: 1,
      }),
    ).toBe("done");
    await expect(
      waitUntil(() => undefined, { timeoutMs: 5, description: "a mail", intervalMs: 1 }),
    ).rejects.toThrow("waiting for a mail");
  });
});

describe("the API coverage gate", () => {
  it("records calls by operation of /_openapi.json and passes only when every documented status was hit", async () => {
    const coverageDirectory = mkdtempSync(join(tmpdir(), "fundus-coverage-"));
    const service = await serveDocument(nitroDocument);
    try {
      await saveOpenApiDocument({ port: service.port, coverageDirectory });
    } finally {
      service.stop();
    }
    const record = createApiCallRecorder({ coverageDirectory });
    expect(
      record({ method: "GET", path: "/api/demo/v1/things?page[size]=1", status: 200 })?.operationId,
    ).toBe("listThings");
    expect(
      record({ method: "GET", path: "/.well-known/oauth-protected-resource/api/demo/v1", status: 200 })
        ?.operationId,
    ).toBe("getResource");
    expect(record({ method: "GET", path: "/_openapi.json", status: 200 })).toBeUndefined();
    expect(
      record({ method: "GET", path: "/api/demo/v1/things", status: 500 })?.responses["401"]?.content,
    ).toEqual({
      "application/json": {
        $ref: "#/$defs/Error",
        $defs: { Error: { type: "object", required: ["code"], properties: { code: { type: "string" } } } },
      },
    });
    expect(record({ method: "GET", path: "/health/live", status: 200 })).toBeUndefined();
    expect(checkApiCoverage({ coverageDirectory }).hasPassed).toBe(false);
    record({ method: "GET", path: "/api/demo/v1/things", status: 401 });
    expect(checkApiCoverage({ coverageDirectory }).hasPassed).toBe(true);
    const report = JSON.parse(readFileSync(join(coverageDirectory, "api-coverage.json"), "utf8")) as {
      readonly documentedStatuses: number;
      readonly hitStatuses: number;
      readonly operations: readonly unknown[];
    };
    expect(report).toMatchObject({ documentedStatuses: 3, hitStatuses: 3 });
    expect(report.operations).toHaveLength(2);
    resetCoverage(coverageDirectory);
    expect(existsSync(join(coverageDirectory, "api"))).toBe(false);
    expect(existsSync(join(coverageDirectory, "openapi.json"))).toBe(false);
    expect(checkApiCoverage({ coverageDirectory }).hasPassed).toBe(false);
  });

  it("passes without a documented 429, fails without another status and reports an undocumented 429", async () => {
    const coverageDirectory = mkdtempSync(join(tmpdir(), "fundus-coverage-"));
    const ok = { description: "OK" };
    const limited = { description: "Too Many Requests" };
    const service = await serveDocument({
      openapi: "3.1.0",
      paths: {
        "/api/demo/v1/things": {
          get: { operationId: "listThings", responses: { "200": ok, "404": ok, "429": limited } },
          post: { operationId: "createThing", responses: { "201": ok } },
        },
      },
    });
    try {
      await saveOpenApiDocument({ port: service.port, coverageDirectory });
    } finally {
      service.stop();
    }
    const record = createApiCallRecorder({ coverageDirectory });
    record({ method: "GET", path: "/api/demo/v1/things", status: 200 });
    record({ method: "POST", path: "/api/demo/v1/things", status: 201 });
    const failed = checkApiCoverage({ coverageDirectory });
    expect(failed.hasPassed).toBe(false);
    expect(failed.report).toContain("listThings GET /api/demo/v1/things  hit 200  missing 404\n");
    record({ method: "GET", path: "/api/demo/v1/things", status: 404 });
    const passed = checkApiCoverage({ coverageDirectory });
    expect(passed.hasPassed).toBe(true);
    expect(passed.report).toContain("3 of 3 documented statuses (100.0 %), 2 of 2 operations complete.");
    record({ method: "GET", path: "/api/demo/v1/things", status: 429 });
    record({ method: "POST", path: "/api/demo/v1/things", status: 429 });
    const { hasPassed, report } = checkApiCoverage({ coverageDirectory });
    expect(hasPassed).toBe(true);
    expect(report).toContain("  createThing: 429");
    expect(report).not.toContain("  listThings: 429");
  });

  it("refuses a document with a response $ref it cannot resolve", async () => {
    const coverageDirectory = mkdtempSync(join(tmpdir(), "fundus-coverage-"));
    const service = await serveDocument({ ...nitroDocument, components: {} });
    try {
      await expect(saveOpenApiDocument({ port: service.port, coverageDirectory })).rejects.toThrow(
        "cannot resolve #/components/responses/Unauthorized",
      );
    } finally {
      service.stop();
    }
  });
});

describe("HTTP exchanges", () => {
  it("sends a request with an explicit Host and reads the response", async () => {
    const port = await findFreePort();
    const server = serveWithMsw(
      http.get(`http://127.0.0.1:${port}/things`, ({ request }) => {
        const headers = new Headers({ "content-type": "application/vnd.api+json" });
        headers.append("set-cookie", "a=1");
        headers.append("set-cookie", "b=2");
        const body = { data: [{ type: "things", id: "thg_1" }], host: request.headers.get("host") };
        return new HttpResponse(JSON.stringify(body), { status: 200, headers });
      }),
    );
    try {
      const response = await sendHttpRequest({
        port,
        host: "acme.demo.test",
        method: "GET",
        path: "/things",
      });
      expect(response.status).toBe(200);
      expect(response.cookies).toEqual(["a=1", "b=2"]);
      expect(readJsonPointer(response.json, "/host")).toBe("acme.demo.test");
      const world: IExchangeWorld = {
        exchanges: [
          { request: { method: "GET", host: "acme.demo.test", path: "/things", headers: {} }, response },
        ],
        values: new Map(),
        backgroundRequests: [],
        recordExchange: () => undefined,
      };
      expect(requireLastExchange(world).response.status).toBe(200);
      expect(listedIdsOf(world)).toEqual(["thg_1"]);
      expect(formatExchange(requireLastExchange(world))).toContain("-> 200");
    } finally {
      server.stop();
    }
  });

  it("fails when no request was sent", () => {
    expect(() =>
      requireLastExchange({
        exchanges: [],
        values: new Map(),
        backgroundRequests: [],
        recordExchange: () => undefined,
      }),
    ).toThrow("No request was sent yet");
  });
});

describe("postgresUrl", () => {
  const endpoint = { host: "127.0.0.1", port: 32768, database: "platform" };

  it("connects a role to the service's database or another one", () => {
    const role = { user: "platform_app", password: "platform_app" };
    expect(postgresUrl({ endpoint, role })).toBe(
      "postgres://platform_app:platform_app@127.0.0.1:32768/platform",
    );
    expect(postgresUrl({ endpoint, role, database: "scenario_1" })).toBe(
      "postgres://platform_app:platform_app@127.0.0.1:32768/scenario_1",
    );
  });

  it("encodes credentials that are not URL-safe", () => {
    expect(postgresUrl({ endpoint, role: { user: "app", password: "p@ss/word" } })).toBe(
      "postgres://app:p%40ss%2Fword@127.0.0.1:32768/platform",
    );
  });
});
