import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { defineModule, platformNavigationItems } from "@fundusstack/module-sdk";
import { createTestPlatform } from "@fundusstack/module-sdk/testing";
import { handoffOpened, userDeleted } from "./fixtures/handoff/events.ts";
import { shown } from "./fixtures/mcpGateway/listeners/showHandoff.ts";
import mcpGateway from "./fixtures/mcpGateway/module.ts";

const server = setupServer(
  http.get(`${location.origin}/api/mcp-gateway/v1/servers`, () => HttpResponse.json({ data: ["srv_1"] })),
);
beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterAll(() => server.close());

// TestPlatformProvider, which renders module components with it, is tested by module tests.

describe("the test platform", () => {
  it("has a test user in a test tenant, and the module under test", () => {
    const test = createTestPlatform({ module: { slug: "mcp-gateway" }, permissions: ["a.b"] });
    expect(test.platform.principal).toEqual({ id: "usr_test", type: "user", displayName: "Test User" });
    expect(test.platform.tenant).toEqual({ id: "ten_test", name: "Test organization" });
    expect(test.platform.module).toEqual({ slug: "mcp-gateway", name: "Sample", version: "1.0.0" });
    expect(test.permissions).toEqual(["a.b"]);
    expect(test.platformOf("mcp-gateway")).toBe(test.platform);
  });

  it("checks a module as the host does, and gives a module from its source the preset's range", async () => {
    const test = createTestPlatform({ platformVersion: "0.5.0" });
    const { platform: _range, ...fromSource } = mcpGateway;
    expect(await test.register(defineModule(fromSource))).toMatchObject({ isOk: true });
    expect(
      await test.register(defineModule({ ...fromSource, slug: "x-later", platform: "^0.6" })),
    ).toMatchObject({
      isOk: false,
      error: { kind: "module_defective" },
    });
    expect(await test.register({ ...fromSource, slug: "x-copy" })).toMatchObject({
      isOk: false,
      error: {
        reason: "x-copy is defective: the export is not a defineModule result of the shared module SDK",
      },
    });
    expect(test.platformOf("mcp-gateway")?.module).toEqual({
      slug: "mcp-gateway",
      name: "mcp-gateway",
      version: "1.4.0",
    });
  });

  it("runs isEnabled again when the permissions change", async () => {
    const test = createTestPlatform({ module: { slug: "mcp-gateway" }, platformVersion: "0.5.0" });
    await test.register(mcpGateway, { name: "MCP Gateway" });
    const navigation = () => test.registry.resolve(platformNavigationItems).map(({ meta }) => meta);
    expect(navigation()).toEqual([]);

    test.setPermissions(["mcp-gateway.use", "mcp-gateway.approve_servers"]);
    expect(navigation()).toMatchObject([{ label: { en: "Approvals" } }]);
    expect(test.platformOf("mcp-gateway")?.permissions.has("mcp-gateway.approve_servers")).toBe(true);

    test.setPermissions(["mcp-gateway.approve_servers"]);
    expect(navigation()).toEqual([]);
  });

  it("delivers the events the test publishes and emits, and records the requests", async () => {
    const test = createTestPlatform({ module: { slug: "mcp-gateway" }, platformVersion: "0.5.0" });
    test.setPermissions(["mcp-gateway.use"]);
    await test.register(mcpGateway);
    const deleted: unknown[] = [];
    test.runtime.bus.subscribe(userDeleted, (envelope) => void deleted.push(envelope));

    // A browser event to the module's listener, which fetches through the platform.
    shown.length = 0;
    test.publish(handoffOpened, { handoffId: "hnd_7" });
    await expect
      .poll(() => shown)
      .toEqual([{ handoffId: "hnd_7", module: "mcp-gateway", servers: { data: ["srv_1"] } }]);
    expect(test.published).toEqual([
      { publisher: "handoff", event: "handoff.opened", payload: { handoffId: "hnd_7" } },
    ]);
    expect(test.requests.map((request) => new URL(request.url).pathname)).toEqual([
      "/api/mcp-gateway/v1/servers",
    ]);

    // A server event of the test tenant, as the realtime channel delivers it.
    test.emit({ type: "platform.user.deleted", data: { userId: "usr_9" } });
    expect(deleted).toMatchObject([
      { type: "platform.user.deleted", tenantId: "ten_test", data: { userId: "usr_9" } },
    ]);
  });

  it("refuses what the host's bus refuses, and records nothing for it", () => {
    const test = createTestPlatform();
    expect(() => test.publish(handoffOpened, { handoffId: "hnd_1" }, "x-costs")).toThrow(
      /only handoff emits it/u,
    );
    expect(test.published).toEqual([]);
  });
});

describe("createTestPlatform", () => {
  it("answers fetch with the test's handler and records the requests", async () => {
    const test = createTestPlatform({
      fetch: (request) => Response.json({ path: new URL(request.url).pathname }),
    });
    const response = await test.platform.fetch("/api/sample/v1/items");
    expect(await response.json()).toEqual({ path: "/api/sample/v1/items" });
    expect(test.requests.map((request) => new URL(request.url).pathname)).toEqual(["/api/sample/v1/items"]);
  });

  it("applies the host's fetch rules", async () => {
    const test = createTestPlatform({ fetch: () => new Response(null, { status: 404 }) });
    await expect(test.platform.fetch("https://evil.example/")).rejects.toMatchObject({ code: "forbidden" });
    await expect(test.platform.fetch("/api/sample/v1/items")).rejects.toMatchObject({ code: "not_found" });
  });

  it("fills emitted server events in for the test tenant", () => {
    const test = createTestPlatform({ tenant: { id: "ten_x" }, module: { slug: "x-notes" } });
    expect(test.platform.module).toEqual({ slug: "x-notes", name: "Sample", version: "1.0.0" });
    expect(test.emit({ type: "sample.item.created", data: { id: "itm_1" } })).toMatchObject({
      type: "sample.item.created",
      tenantId: "ten_x",
      data: { id: "itm_1" },
    });
  });
});
