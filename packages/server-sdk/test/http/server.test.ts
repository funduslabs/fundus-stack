import { describe, expect, it, vi } from "vitest";
import { createLogger, err, type ILogEntry, ok } from "@fundusstack/platform-sdk/core";
import {
  applySparseFieldsets,
  checkIfMatch,
  clientNetworkOf,
  computeEtag,
  createCollectionDocument,
  decodeCursor,
  encodeCursor,
  formatTraceparent,
  handleLiveness,
  handleReadiness,
  handleVersion,
  limitIdleTime,
  parseSort,
  readBearerToken,
  readCookie,
  serializeCookie,
} from "@fundusstack/server-sdk/http";

const base = "https://acme.demo.test/api/demo/v1";

describe("health and version", () => {
  it("answers liveness, readiness with every check and the build as JSON:API", async () => {
    const live = await handleLiveness();
    expect(live.headers.get("content-type")).toBe("application/vnd.api+json");
    expect(live.headers.get("cache-control")).toBe("no-store");
    const liveDocument = await live.json();
    expect(liveDocument).toEqual({
      data: { type: "health-checks", id: "live", attributes: { status: "pass" } },
    });
    expect(live.headers.get("etag")).toBe(computeEtag(liveDocument.data));
    const entries: ILogEntry[] = [];
    const logger = createLogger({
      service: { name: "service-test", version: "0.0.0" },
      sink: (entry) => entries.push(entry),
    });
    const ready = await handleReadiness({
      readinessChecks: [{ name: "database", check: async () => {} }],
      logger,
    });
    expect(ready.status).toBe(200);
    expect(await ready.json()).toEqual({
      data: {
        type: "health-checks",
        id: "ready",
        attributes: { status: "pass", checks: { database: [{ status: "pass" }] } },
      },
    });
    const notReady = await handleReadiness({
      readinessChecks: [
        { name: "database", check: async () => {} },
        { name: "cache", check: () => Promise.reject(new Error("connection refused")) },
        { name: "queue", check: async () => err({ detail: "queue not reachable" }) },
        { name: "search", check: async () => ok(undefined) },
      ],
      logger,
    });
    expect(notReady.status).toBe(503);
    expect(notReady.headers.get("etag")).toBeNull();
    const unavailable = { status: "503", code: "unavailable", title: "Service Unavailable" };
    expect(await notReady.json()).toEqual({
      errors: [
        { ...unavailable, detail: "The readiness check cache failed.", meta: { check: "cache" } },
        { ...unavailable, detail: "queue not reachable", meta: { check: "queue" } },
      ],
      meta: {
        checks: {
          database: [{ status: "pass" }],
          cache: [{ status: "fail", output: "The readiness check cache failed." }],
          queue: [{ status: "fail", output: "queue not reachable" }],
          search: [{ status: "pass" }],
        },
      },
    });
    expect(entries).toMatchObject([
      { level: "warn", msg: "readiness check failed", check: "cache", error: { name: "Error" } },
      { level: "warn", msg: "readiness check failed", check: "queue" },
    ]);
    expect(JSON.stringify(entries)).not.toContain("connection refused");
    const version = await handleVersion({ build: { name: "demo", version: "1.0.0", apiVersions: ["v1"] } });
    expect(version.headers.get("content-type")).toBe("application/vnd.api+json");
    expect(await version.json()).toEqual({
      data: {
        type: "versions",
        id: "demo",
        attributes: { name: "demo", version: "1.0.0", apiVersions: ["v1"] },
      },
    });
  });
});

describe("JSON:API helpers", () => {
  it("round-trips cursors and parses sort", () => {
    expect(decodeCursor(encodeCursor(["2026-01-01", "usr_1"]), "page[after]")).toEqual({
      isOk: true,
      value: ["2026-01-01", "usr_1"],
    });
    expect(decodeCursor("%%%", "page[after]")).toMatchObject({
      isOk: false,
      error: { code: "invalid_request" },
    });
    expect(parseSort({ value: "-createdAt,name", allowed: ["createdAt", "name"] })).toEqual({
      isOk: true,
      value: [
        { field: "createdAt", direction: "descending" },
        { field: "name", direction: "ascending" },
      ],
    });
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
    expect(checkIfMatch({ ifMatch: etag, currentEtag: etag })).toEqual({ isOk: true, value: undefined });
    expect(checkIfMatch({ ifMatch: '"other"', currentEtag: etag })).toMatchObject({
      isOk: false,
      error: { code: "precondition_failed" },
    });
  });
});

describe("HTTP helpers", () => {
  it("reads and writes cookies, bearer tokens and trace parents", () => {
    const request = new Request(base, {
      headers: { cookie: "a=1; __Host-fundus_session=x%20y", authorization: "Bearer abc.def" },
    });
    expect(readCookie(request, "__Host-fundus_session")).toBe("x y");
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

/** A source that sends `chunks`, each after its delay in ms, and records whether it was cancelled. */
function sourceOf(chunks: readonly (readonly [number, string])[]) {
  const state = { cancelled: false, pulled: 0 };
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>(
    {
      async pull(controller) {
        const next = chunks[state.pulled];
        state.pulled += 1;
        if (next === undefined) return controller.close();
        await new Promise((resolve) => setTimeout(resolve, next[0]));
        controller.enqueue(encoder.encode(next[1]));
      },
      cancel() {
        state.cancelled = true;
      },
    },
    { highWaterMark: 0 },
  );
  return { stream, state };
}

describe("clientNetworkOf", () => {
  it.each([
    ["203.0.113.9", "203.0.113.9"],
    ["::ffff:203.0.113.9", "203.0.113.9"],
    ["::FFFF:cb00:7109", "203.0.113.9"],
    ["2001:db8:1:2::1", "2001:db8:1:2::/64"],
    ["2001:0DB8:0001:0002:ffff:ffff:ffff:ffff", "2001:db8:1:2::/64"],
    ["2001:db8::1", "2001:db8:0:0::/64"],
    ["2001:db8:1:3::1", "2001:db8:1:3::/64"],
    ["fe80::1%eth0", "fe80:0:0:0::/64"],
    ["::1", "0:0:0:0::/64"],
    ["unknown", "unknown"],
    ["", ""],
  ])("counts %s as %s", (address, expected) => {
    expect(clientNetworkOf(address)).toBe(expected);
  });
});

describe("limitIdleTime", () => {
  it("relays a stream longer than the idle timeout while chunks keep coming", async () => {
    const { stream } = sourceOf([
      [30, "a"],
      [30, "b"],
      [30, "c"],
      [30, "d"],
    ]);
    const text = await new Response(limitIdleTime(stream, { idleTimeoutMs: 60 })).text();
    expect(text).toBe("abcd");
    expect(stream.locked).toBe(false);
  });

  it("fails with a TimeoutError and cancels the source when it stays silent", async () => {
    const { stream, state } = sourceOf([
      [0, "a"],
      [500, "b"],
    ]);
    const reader = limitIdleTime(stream, { idleTimeoutMs: 50 }).getReader();
    expect(new TextDecoder().decode((await reader.read()).value)).toBe("a");
    await expect(reader.read()).rejects.toMatchObject({ name: "TimeoutError" });
    expect(state.cancelled).toBe(true);
    await vi.waitFor(() => expect(stream.locked).toBe(false));
  });

  it("reads only when asked and cancels the source when cancelled", async () => {
    const { stream, state } = sourceOf([
      [0, "a"],
      [0, "b"],
      [0, "c"],
    ]);
    const reader = limitIdleTime(stream, { idleTimeoutMs: 50 }).getReader();
    await reader.read();
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(state.pulled).toBe(1);
    await reader.cancel();
    expect(state.cancelled).toBe(true);
    expect(stream.locked).toBe(false);
  });

  it("unlocks the source when cancelled during a pending read, and refuses an idle timeout setTimeout cannot keep", async () => {
    const { stream, state } = sourceOf([[500, "a"]]);
    const reader = limitIdleTime(stream, { idleTimeoutMs: 1000 }).getReader();
    const pending = reader.read();
    await reader.cancel();
    expect(await pending).toEqual({ done: true, value: undefined });
    expect(state.cancelled).toBe(true);
    expect(stream.locked).toBe(false);
    expect(limitIdleTime(sourceOf([]).stream, { idleTimeoutMs: 2 ** 31 })).toBeInstanceOf(ReadableStream);
  });
});
