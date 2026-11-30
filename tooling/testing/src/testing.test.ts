import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import { once } from "node:events";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { OperationDefinition } from "@fundusstack/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  checkApiCoverage,
  createApiCallRecorder,
  type ExchangeWorld,
  findFreePort,
  formatExchange,
  interpolate,
  listedIdsOf,
  readJsonPointer,
  requireLastExchange,
  resetCoverage,
  sendHttpRequest,
  waitUntil,
} from "./index.ts";

const operations = {
  listThings: {
    operationId: "listThings",
    method: "GET",
    path: "/things",
    servers: ["https://{tenantHost}/api/demo/v1"],
    tags: ["things"],
    permission: "member",
    events: [],
    security: [],
    responses: { "200": { headers: [] }, "401": { headers: [] }, default: { headers: [] } },
  },
  getJwks: {
    operationId: "getJwks",
    method: "GET",
    path: "/.well-known/jwks.json",
    servers: ["https://{tenantHost}/"],
    tags: ["oidc"],
    permission: "public",
    events: [],
    security: [],
    responses: { "200": { headers: [] } },
  },
} as const satisfies Record<string, OperationDefinition>;

afterEach(() => {
  vi.restoreAllMocks();
});

describe("readJsonPointer and interpolate", () => {
  it("reads values at JSON pointers", () => {
    const document = { data: [{ id: "a/b", "x~y": 1 }] };
    expect(readJsonPointer(document, "/data/0/id")).toBe("a/b");
    expect(readJsonPointer(document, "/data/0/x~0y")).toBe(1);
    expect(readJsonPointer(document, "/data/1/id")).toBeUndefined();
    expect(readJsonPointer(document, "")).toBe(document);
  });

  it("replaces remembered values and fails on unknown names", () => {
    const values = new Map([["user.id", "usr_1"]]);
    expect(interpolate("/users/{user.id}", values)).toBe("/users/usr_1");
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
  it("records calls by operation and passes only when every documented status was hit", () => {
    vi.spyOn(console, "log").mockImplementation(() => {});
    const coverageDirectory = mkdtempSync(join(tmpdir(), "fundus-coverage-"));
    const record = createApiCallRecorder({ operations, coverageDirectory });
    expect(
      record({ method: "GET", path: "/api/demo/v1/things?page[size]=1", status: 200 })?.operationId,
    ).toBe("listThings");
    expect(record({ method: "GET", path: "/.well-known/jwks.json", status: 200 })?.operationId).toBe(
      "getJwks",
    );
    expect(record({ method: "GET", path: "/health/live", status: 200 })).toBeUndefined();
    expect(checkApiCoverage({ operations, coverageDirectory })).toBe(false);
    record({ method: "GET", path: "/api/demo/v1/things", status: 401 });
    expect(checkApiCoverage({ operations, coverageDirectory })).toBe(true);
    const report = JSON.parse(readFileSync(join(coverageDirectory, "api-coverage.json"), "utf8")) as {
      readonly documentedStatuses: number;
      readonly hitStatuses: number;
    };
    expect(report).toMatchObject({ documentedStatuses: 3, hitStatuses: 3 });
    resetCoverage(coverageDirectory);
    expect(existsSync(join(coverageDirectory, "api"))).toBe(false);
    expect(checkApiCoverage({ operations, coverageDirectory })).toBe(false);
  });
});

describe("HTTP exchanges", () => {
  it("sends a request with an explicit Host and reads the response", async () => {
    const port = await findFreePort();
    const server = createServer((request, response) => {
      response.setHeader("set-cookie", ["a=1", "b=2"]);
      response.writeHead(200, { "content-type": "application/vnd.api+json" });
      response.end(JSON.stringify({ data: [{ type: "things", id: "thg_1" }], host: request.headers.host }));
    });
    server.listen(port, "127.0.0.1");
    await once(server, "listening");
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
      const world: ExchangeWorld = {
        exchanges: [
          { request: { method: "GET", host: "acme.demo.test", path: "/things", headers: {} }, response },
        ],
        values: new Map(),
        backgroundRequests: [],
      };
      expect(requireLastExchange(world).response.status).toBe(200);
      expect(listedIdsOf(world)).toEqual(["thg_1"]);
      expect(formatExchange(requireLastExchange(world))).toContain("-> 200");
    } finally {
      server.close();
    }
  });

  it("fails when no request was sent", () => {
    expect(() => requireLastExchange({ exchanges: [], values: new Map(), backgroundRequests: [] })).toThrow(
      "No request was sent yet",
    );
  });
});
