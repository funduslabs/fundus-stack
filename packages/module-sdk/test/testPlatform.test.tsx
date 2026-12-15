import { act, cleanup, render, screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { useState } from "react";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import {
  defineModule,
  platformNavigationItems,
  useEvent,
  usePlatform,
  usePlugin,
  usePublish,
} from "@fundusstack/module-sdk";
import { createTestPlatform, TestPlatformProvider } from "@fundusstack/module-sdk/testing";
import { handoffOpened, handoffOpenRequested, userDeleted } from "./fixtures/handoff/events.ts";
import { shown } from "./fixtures/mcpGateway/listeners/showHandoff.ts";
import mcpGateway from "./fixtures/mcpGateway/module.ts";

const server = setupServer(
  http.get(`${location.origin}/api/mcp-gateway/v1/servers`, () => HttpResponse.json({ data: ["srv_1"] })),
);
beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterAll(() => server.close());
afterEach(cleanup);

/** The navigation of every enabled module, and whether the module under test may approve. */
function Navigation() {
  const items = usePlugin(platformNavigationItems);
  const { permissions } = usePlatform();
  return (
    <>
      <ul>
        {items.map(({ key, meta }) => (
          <li key={key}>{meta.label.en}</li>
        ))}
      </ul>
      <p>{permissions.has("mcp-gateway.approve_servers") ? "may approve" : "may not approve"}</p>
    </>
  );
}

/** Asks handoff to open a handoff, and shows the users deleted on the realtime channel. */
function Handoffs() {
  const publish = usePublish();
  const [deleted, setDeleted] = useState<readonly string[]>([]);
  useEvent(userDeleted, ({ data }) => setDeleted((previous) => [...previous, data.userId]));
  return (
    <>
      <button type="button" onClick={() => publish(handoffOpenRequested, { handoffId: "hnd_1" })}>
        open
      </button>
      <output>{deleted.join(",")}</output>
    </>
  );
}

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

  it("runs isEnabled again and renders anew when the permissions change", async () => {
    const test = createTestPlatform({ module: { slug: "mcp-gateway" }, platformVersion: "0.5.0" });
    await test.register(mcpGateway, { name: "MCP Gateway" });
    render(
      <TestPlatformProvider platform={test}>
        <Navigation />
      </TestPlatformProvider>,
    );
    expect(screen.queryAllByRole("listitem")).toEqual([]);
    expect(screen.getByText("may not approve")).toBeTruthy();

    act(() => test.setPermissions(["mcp-gateway.use", "mcp-gateway.approve_servers"]));
    expect(screen.getAllByRole("listitem").map((item) => item.textContent)).toEqual(["Approvals"]);
    expect(screen.getByText("may approve")).toBeTruthy();
    expect(test.platformOf("mcp-gateway")?.permissions.has("mcp-gateway.use")).toBe(true);

    act(() => test.setPermissions(["mcp-gateway.approve_servers"]));
    expect(screen.queryAllByRole("listitem")).toEqual([]);
  });

  it("delivers events in both directions: the test publishes and emits, the module publishes", async () => {
    const test = createTestPlatform({ module: { slug: "mcp-gateway" }, platformVersion: "0.5.0" });
    test.setPermissions(["mcp-gateway.use"]);
    await test.register(mcpGateway);
    render(
      <TestPlatformProvider platform={test}>
        <Handoffs />
      </TestPlatformProvider>,
    );

    // To the module: a browser event to its listener, a server event to its component.
    shown.length = 0;
    test.publish(handoffOpened, { handoffId: "hnd_7" });
    await expect
      .poll(() => shown)
      .toEqual([{ handoffId: "hnd_7", module: "mcp-gateway", servers: { data: ["srv_1"] } }]);
    act(() => void test.emit({ type: "platform.user.deleted", data: { userId: "usr_9" } }));
    expect(screen.getByRole("status").textContent).toBe("usr_9");

    // From the module: the test observes what it published.
    act(() => screen.getByRole("button", { name: "open" }).click());
    expect(test.published).toEqual([
      { publisher: "handoff", event: "handoff.opened", payload: { handoffId: "hnd_7" } },
      { publisher: "mcp-gateway", event: "handoff.open_requested", payload: { handoffId: "hnd_1" } },
    ]);
    expect(test.requests.map((request) => new URL(request.url).pathname)).toEqual([
      "/api/mcp-gateway/v1/servers",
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
