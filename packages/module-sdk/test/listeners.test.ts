import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { defineModule, type IListenerHandler, type IServerEventEnvelope, on } from "@fundusstack/module-sdk";
import {
  createPlatform,
  createPlatformRuntime,
  createPluginRegistry,
  type IPlatformRuntime,
} from "@fundusstack/module-sdk/host";
import { handoffOpened, userDeleted } from "./fixtures/handoff/events.ts";
import { shown } from "./fixtures/mcpGateway/listeners/showHandoff.ts";
import mcpGateway from "./fixtures/mcpGateway/module.ts";

const server = setupServer(
  http.get(`${location.origin}/api/mcp-gateway/v1/servers`, () => HttpResponse.json({ data: ["srv_1"] })),
);
beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterAll(() => server.close());

const USER = {
  principal: { id: "usr_1", type: "user", displayName: "Ada" },
  tenant: { id: "ten_1", name: "Acme" },
} as const;

/** The runtime of a page, with `emit` for the events of its realtime channel. */
function page() {
  const errors: unknown[] = [];
  const handlers = new Set<{ type: string; handler: (event: IServerEventEnvelope) => void }>();
  const runtime = createPlatformRuntime({
    language: "en",
    theme: "light",
    server: {
      subscribe(type, handler) {
        const entry = { type, handler };
        handlers.add(entry);
        return () => void handlers.delete(entry);
      },
    },
    onError: (error) => void errors.push(error),
  });
  const emit = (event: IServerEventEnvelope) => {
    for (const { type, handler } of handlers) if (type === event.type) handler(event);
  };
  return { runtime, errors, emit };
}

/** Registers `module` with a registry on the bus of `runtime`, for a user with `permissions`. */
async function registerOn(runtime: IPlatformRuntime, module: unknown, permissions: readonly string[]) {
  const registry = createPluginRegistry({
    platformVersion: "0.5.0",
    context: { ...USER, permissions },
    bus: runtime.bus,
  });
  const slug = (module as { slug: string }).slug;
  const platform = createPlatform({
    ...USER,
    module: { slug, name: slug, version: "1.0.0" },
    permissions,
    toast: () => {},
  });
  const result = await registry.register({ module, slug, name: slug, position: 0, platform });
  expect(result.isOk).toBe(true);
  return registry;
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

describe("on", () => {
  it("runs the listener of the example configuration with the payload and the module's platform object", async () => {
    const { runtime, errors } = page();
    await registerOn(runtime, mcpGateway, ["mcp-gateway.use"]);
    expect(runtime.bus.publish("handoff", handoffOpened, { handoffId: "hnd_1" }).isOk).toBe(true);
    await vi.waitFor(() => expect(shown).toHaveLength(1));
    expect(shown).toEqual([{ handoffId: "hnd_1", module: "mcp-gateway", servers: { data: ["srv_1"] } }]);
    expect(errors).toEqual([]);
  });

  it("loads the handler on the first event, once, and keeps the order of the events", async () => {
    const { runtime } = page();
    const calls: string[] = [];
    const handler: IListenerHandler<{ handoffId: string }> = ({ handoffId }, platform) =>
      void calls.push(`${platform.module.slug}:${handoffId}`);
    const load = vi.fn<() => Promise<typeof handler>>(
      () => new Promise<typeof handler>((resolve) => setTimeout(() => resolve(handler), 5)),
    );
    const module = defineModule({
      slug: "x-costs",
      version: "1.0.0",
      platform: "^0.5",
      listeners: [on(handoffOpened, load)],
    });
    await registerOn(runtime, module, []);
    expect(load).not.toHaveBeenCalled();
    runtime.bus.publish("handoff", handoffOpened, { handoffId: "hnd_1" });
    runtime.bus.publish("handoff", handoffOpened, { handoffId: "hnd_2" });
    await vi.waitFor(() => expect(calls).toEqual(["x-costs:hnd_1", "x-costs:hnd_2"]));
    expect(load).toHaveBeenCalledOnce();
  });

  it("skips events while the module is not enabled for the user", async () => {
    const { runtime } = page();
    const load = vi.fn<() => Promise<() => void>>(() => Promise.resolve(() => {}));
    const module = defineModule({
      slug: "x-costs",
      version: "1.0.0",
      platform: "^0.5",
      isEnabled: ({ permissions }) => permissions.has("x-costs.view"),
      listeners: [on(handoffOpened, load)],
    });
    const registry = await registerOn(runtime, module, []);
    runtime.bus.publish("handoff", handoffOpened, { handoffId: "hnd_1" });
    await settle();
    expect(load).not.toHaveBeenCalled();
    registry.setContext({ ...USER, permissions: ["x-costs.view"] });
    runtime.bus.publish("handoff", handoffOpened, { handoffId: "hnd_2" });
    await vi.waitFor(() => expect(load).toHaveBeenCalledOnce());
  });

  it("receives server events, and reports a load that fails once and a failing handler", async () => {
    const { runtime, errors, emit } = page();
    const deleted: string[] = [];
    const failing = defineModule({
      slug: "x-broken",
      version: "1.0.0",
      platform: "^0.5",
      listeners: [
        on(userDeleted, () => Promise.reject(new Error("offline"))),
        on(handoffOpened, () => Promise.resolve("not a function" as never)),
        on(userDeleted, () => Promise.resolve(() => Promise.reject(new Error("boom")))),
        on(userDeleted, () => Promise.resolve(({ data }) => void deleted.push(data.userId))),
      ],
    });
    await registerOn(runtime, failing, []);
    runtime.bus.publish("handoff", handoffOpened, { handoffId: "hnd_1" });
    runtime.bus.publish("handoff", handoffOpened, { handoffId: "hnd_2" });
    const envelope = {
      id: "evt_1",
      type: "platform.user.deleted",
      tenantId: "ten_1",
      occurredAt: "2026-12-15T00:00:00Z",
    };
    emit({ ...envelope, data: { userId: "usr_9" } });
    emit({ ...envelope, data: { userId: "usr_8" } });
    await vi.waitFor(() => expect(deleted).toEqual(["usr_9", "usr_8"]));
    await settle();
    // A failed load is reported once; the failing handler for every event; nobody else is affected.
    expect(errors).toHaveLength(4);
    expect(errors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ code: "invalid_config", detail: expect.stringMatching(/handoff\.opened/) }),
        expect.objectContaining({
          code: "invalid_config",
          detail: expect.stringMatching(/platform\.user\.deleted/),
        }),
        new Error("boom"),
      ]),
    );
  });
});
