import type { IServerEventEnvelope } from "@fundusstack/module-sdk";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createEventStream } from "@fundusstack/module-sdk/host";

class FakeEventSource {
  static instances: FakeEventSource[] = [];
  listener: ((message: MessageEvent) => void) | undefined;
  closed = false;
  constructor(readonly url: string) {
    FakeEventSource.instances.push(this);
  }
  addEventListener(type: string, listener: (message: MessageEvent) => void) {
    if (type === "message") this.listener = listener;
  }
  close() {
    this.closed = true;
  }
  send(data: unknown, origin = location.origin) {
    this.listener?.(
      new MessageEvent("message", { data: typeof data === "string" ? data : JSON.stringify(data), origin }),
    );
  }
}

/** An event as the platform sends it, with the `actor` of the full envelope. */
function event(type: string, tenantId = "ten_1") {
  return {
    id: `evt_${type}`,
    type,
    tenantId,
    actor: { type: "system" },
    occurredAt: "2026-12-01T00:00:00.000Z",
    data: {},
  };
}

const tick = () => new Promise<void>((resolve) => queueMicrotask(resolve));

afterEach(() => {
  FakeEventSource.instances = [];
});

describe("createEventStream", () => {
  it("opens one connection for every subscribed type and reconnects when the set changes", async () => {
    const stream = createEventStream({ tenantId: "ten_1", EventSource: FakeEventSource });
    const unsubscribe = stream.subscribe("mcp-gateway.server.approved", () => {});
    stream.subscribe("platform.user.*", () => {});
    await tick();
    expect(FakeEventSource.instances.map((source) => source.url)).toEqual([
      `${location.origin}/api/platform/v1/events?types=${encodeURIComponent("mcp-gateway.server.approved,platform.user.*")}`,
    ]);
    unsubscribe();
    await tick();
    expect(FakeEventSource.instances[0]?.closed).toBe(true);
    expect(FakeEventSource.instances[1]?.url).toBe(
      `${location.origin}/api/platform/v1/events?types=${encodeURIComponent("platform.user.*")}`,
    );
    stream.close();
    expect(FakeEventSource.instances[1]?.closed).toBe(true);
  });

  it("does not connect without subscriptions", async () => {
    const stream = createEventStream({ tenantId: "ten_1", EventSource: FakeEventSource });
    stream.subscribe("platform.user.created", () => {})();
    await tick();
    expect(FakeEventSource.instances).toEqual([]);
  });

  it("delivers matching events of the current tenant only", async () => {
    const stream = createEventStream({ tenantId: "ten_1", EventSource: FakeEventSource });
    const exact = vi.fn<(event: IServerEventEnvelope) => void>();
    const wildcard = vi.fn<(event: IServerEventEnvelope) => void>();
    stream.subscribe("mcp-gateway.server.approved", exact);
    stream.subscribe("mcp-gateway.*", wildcard);
    await tick();
    const source = FakeEventSource.instances[0]!;
    source.send(event("mcp-gateway.server.approved"));
    source.send(event("mcp-gateway.server.deleted"));
    source.send(event("mcp-gateway.server.approved", "ten_2"));
    source.send(event("mcp-gatewayx.server.approved"));
    expect(exact.mock.calls.map(([delivered]) => delivered.type)).toEqual(["mcp-gateway.server.approved"]);
    expect(wildcard.mock.calls.map(([delivered]) => delivered.type)).toEqual([
      "mcp-gateway.server.approved",
      "mcp-gateway.server.deleted",
    ]);
  });

  it("hands on only the small envelope: id, type, tenantId, occurredAt, data and audience", async () => {
    const stream = createEventStream({ tenantId: "ten_1", EventSource: FakeEventSource });
    const handler = vi.fn<(event: IServerEventEnvelope) => void>();
    stream.subscribe("platform.user.deleted", handler);
    await tick();
    const audience = [{ kind: "tenant" }];
    FakeEventSource.instances[0]!.send({ ...event("platform.user.deleted"), audience, traceparent: "00-x" });
    expect(handler.mock.calls[0]?.[0]).toEqual({
      id: "evt_platform.user.deleted",
      type: "platform.user.deleted",
      tenantId: "ten_1",
      occurredAt: "2026-12-01T00:00:00.000Z",
      data: {},
      audience,
    });
  });

  it("reports malformed messages and failing handlers without stopping delivery", async () => {
    const onError = vi.fn<(error: unknown) => void>();
    const stream = createEventStream({ tenantId: "ten_1", EventSource: FakeEventSource, onError });
    const second = vi.fn<(event: IServerEventEnvelope) => void>();
    stream.subscribe("platform.user.created", () => {
      throw new Error("boom");
    });
    stream.subscribe("platform.user.created", second);
    await tick();
    const source = FakeEventSource.instances[0]!;
    source.send("not json");
    source.send({ type: "platform.user.created" });
    source.send({ ...event("platform.user.created"), type: 42 });
    source.send({ ...event("platform.user.created"), occurredAt: undefined });
    source.send(event("platform.user.created"));
    expect(onError).toHaveBeenCalledTimes(5);
    expect(second).toHaveBeenCalledOnce();
  });

  it("drops messages from another origin and closes the connection", async () => {
    const onError = vi.fn<(error: unknown) => void>();
    const stream = createEventStream({ tenantId: "ten_1", EventSource: FakeEventSource, onError });
    const handler = vi.fn<(event: IServerEventEnvelope) => void>();
    stream.subscribe("platform.user.created", handler);
    await tick();
    const source = FakeEventSource.instances[0]!;
    source.send(event("platform.user.created"), "https://evil.example");
    expect(handler).not.toHaveBeenCalled();
    expect(onError).toHaveBeenCalledOnce();
    expect(source.closed).toBe(true);
  });

  it.each(["", "*", "user", "user.**", "User.created", "user.created,team.*"])(
    "refuses the type %j",
    (type) => {
      const stream = createEventStream({ tenantId: "ten_1", EventSource: FakeEventSource });
      expect(() => stream.subscribe(type, () => {})).toThrow(/The event stream takes one event type/);
    },
  );

  it("takes only a path of the tenant origin", () => {
    for (const url of ["https://evil.example/events", "//evil.example/events", "/\t/evil.example/events"]) {
      expect(() => createEventStream({ tenantId: "ten_1", url })).toThrow(/path of the tenant origin/);
    }
  });
});
