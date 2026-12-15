import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createEventBus,
  createEventStream,
  createPlatform,
  createPreferencesStore,
} from "@fundusstack/module-sdk/host";
import { handoffOpened, handoffOpenRequested, userDeleted } from "./fixtures/handoff/events.ts";
import { serverEvent } from "@fundusstack/module-sdk";

/** An `EventSource` the test sends messages through. */
class FakeEventSource {
  static instances: FakeEventSource[] = [];
  listener: ((message: MessageEvent) => void) | undefined;
  constructor(readonly url: string) {
    FakeEventSource.instances.push(this);
  }
  addEventListener(_type: string, listener: (message: MessageEvent) => void) {
    this.listener = listener;
  }
  close() {}
  send(data: unknown) {
    this.listener?.(new MessageEvent("message", { data: JSON.stringify(data), origin: location.origin }));
  }
}

const tick = () => new Promise<void>((resolve) => queueMicrotask(resolve));

afterEach(() => {
  FakeEventSource.instances = [];
});

describe("createEventBus", () => {
  it("receives server events of the realtime channel in the small envelope", async () => {
    const server = createEventStream({ tenantId: "ten_1", EventSource: FakeEventSource });
    const bus = createEventBus({ server });
    const handler = vi.fn<(event: unknown) => void>();
    bus.subscribe(userDeleted, handler);
    await tick();
    expect(FakeEventSource.instances[0]?.url).toContain(encodeURIComponent("platform.user.deleted"));
    const event = {
      id: "evt_1",
      type: "platform.user.deleted",
      tenantId: "ten_1",
      occurredAt: "2026-12-15T00:00:00Z",
    };
    FakeEventSource.instances[0]?.send({ ...event, actor: { type: "system" }, data: { userId: "usr_1" } });
    expect(handler).toHaveBeenCalledWith({ ...event, data: { userId: "usr_1" } });
  });

  it("delivers browser events only in the tab and returns no answer", () => {
    const bus = createEventBus();
    const handler = vi.fn<(payload: unknown) => string>(() => "an answer");
    const unsubscribe = bus.subscribe(handoffOpenRequested, handler);
    expect(bus.publish("x-costs", handoffOpenRequested, { handoffId: "hnd_1" })).toEqual({
      isOk: true,
      value: undefined,
    });
    unsubscribe();
    bus.publish("x-costs", handoffOpenRequested, { handoffId: "hnd_2" });
    expect(handler.mock.calls).toEqual([[{ handoffId: "hnd_1" }]]);
  });

  it("lets only the owner publish an emitted event; the host publishes as platform", () => {
    const bus = createEventBus();
    expect(bus.publish("handoff", handoffOpened, { handoffId: "hnd_1" }).isOk).toBe(true);
    expect(bus.publish("platform", handoffOpened, { handoffId: "hnd_1" })).toMatchObject({
      isOk: false,
      error: { code: "forbidden", detail: "platform may not publish handoff.opened: only handoff emits it." },
    });
    expect(bus.publish("handoff", userDeleted, {})).toMatchObject({
      isOk: false,
      error: { code: "forbidden" },
    });
  });

  it("refuses subscriptions to invalid events and stops after close", () => {
    const onError = vi.fn<(error: unknown) => void>();
    const bus = createEventBus({ onError });
    for (const event of [
      serverEvent("platform.user"),
      serverEvent("platform.User.deleted"),
      { ...handoffOpened },
    ]) {
      bus.subscribe(event, () => {});
    }
    expect(onError).toHaveBeenCalledTimes(3);
    const handler = vi.fn<(payload: unknown) => void>();
    bus.subscribe(handoffOpened, handler);
    bus.close();
    bus.publish("handoff", handoffOpened, { handoffId: "hnd_1" });
    bus.subscribe(handoffOpened, handler);
    bus.publish("handoff", handoffOpened, { handoffId: "hnd_2" });
    expect(handler).not.toHaveBeenCalled();
  });

  it("listens with a handler that gets the platform object", async () => {
    const bus = createEventBus();
    const platform = createPlatform({
      principal: { id: "usr_1", type: "user", displayName: "Ada" },
      tenant: { id: "ten_1", name: "Acme" },
      module: { slug: "x-costs", name: "Costs", version: "1.0.0" },
      permissions: [],
      toast: () => {},
    });
    const handler = vi.fn<(payload: unknown, platform: unknown) => void>();
    const listener = { event: handoffOpened, load: () => Promise.resolve(handler) };
    const stop = bus.listen({ listener, platform });
    bus.publish("handoff", handoffOpened, { handoffId: "hnd_1" });
    await vi.waitFor(() => expect(handler).toHaveBeenCalledWith({ handoffId: "hnd_1" }, platform));
    stop();
    bus.publish("handoff", handoffOpened, { handoffId: "hnd_2" });
    await tick();
    expect(handler).toHaveBeenCalledOnce();
  });
});

describe("createPreferencesStore", () => {
  it("notifies only when the language or the theme changes", () => {
    const store = createPreferencesStore({ language: "en", theme: "light" });
    const listener = vi.fn<() => void>();
    const unsubscribe = store.subscribe(listener);
    const before = store.get();
    store.set({ language: "en" });
    expect(store.get()).toBe(before);
    store.set({ theme: "dark" });
    expect(store.get()).toEqual({ language: "en", theme: "dark" });
    unsubscribe();
    store.set({ language: "de" });
    expect(listener).toHaveBeenCalledOnce();
  });
});
