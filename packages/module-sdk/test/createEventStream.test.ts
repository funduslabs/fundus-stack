import type { FundusEvent } from "@funduslabs/core";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createEventStream } from "@funduslabs/module-sdk/host";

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

function event(type: string, tenantId = "ten_1"): FundusEvent {
  return {
    id: `evt_${type}`,
    type,
    source: "fundus-mcp-gateway",
    tenantId,
    actor: { type: "system", id: "x" },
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
    const stream = createEventStream({ tenantId: "ten_1", EventSource: FakeEventSource as never });
    const unsubscribe = stream.subscribe("mcp_gateway.server_approved", () => {});
    stream.subscribe("user.*", () => {});
    await tick();
    expect(FakeEventSource.instances.map((source) => source.url)).toEqual([
      `${location.origin}/api/platform/v1/events?types=${encodeURIComponent("mcp_gateway.server_approved,user.*")}`,
    ]);
    unsubscribe();
    await tick();
    expect(FakeEventSource.instances[0]?.closed).toBe(true);
    expect(FakeEventSource.instances[1]?.url).toBe(
      `${location.origin}/api/platform/v1/events?types=${encodeURIComponent("user.*")}`,
    );
    stream.close();
    expect(FakeEventSource.instances[1]?.closed).toBe(true);
  });

  it("does not connect without subscriptions", async () => {
    const stream = createEventStream({ tenantId: "ten_1", EventSource: FakeEventSource as never });
    stream.subscribe("user.created", () => {})();
    await tick();
    expect(FakeEventSource.instances).toEqual([]);
  });

  it("delivers matching events of the current tenant only", async () => {
    const stream = createEventStream({ tenantId: "ten_1", EventSource: FakeEventSource as never });
    const exact = vi.fn<(event: FundusEvent) => void>();
    const wildcard = vi.fn<(event: FundusEvent) => void>();
    stream.subscribe("mcp_gateway.server_approved", exact);
    stream.subscribe("mcp_gateway.*", wildcard);
    await tick();
    const source = FakeEventSource.instances[0]!;
    source.send(event("mcp_gateway.server_approved"));
    source.send(event("mcp_gateway.server_deleted"));
    source.send(event("mcp_gateway.server_approved", "ten_2"));
    source.send(event("mcp_gatewayx.server_approved"));
    expect(exact.mock.calls.map(([delivered]) => delivered.type)).toEqual(["mcp_gateway.server_approved"]);
    expect(wildcard.mock.calls.map(([delivered]) => delivered.type)).toEqual([
      "mcp_gateway.server_approved",
      "mcp_gateway.server_deleted",
    ]);
  });

  it("reports malformed messages and failing handlers without stopping delivery", async () => {
    const onError = vi.fn<(error: unknown) => void>();
    const stream = createEventStream({ tenantId: "ten_1", EventSource: FakeEventSource as never, onError });
    const second = vi.fn<(event: FundusEvent) => void>();
    stream.subscribe("user.created", () => {
      throw new Error("boom");
    });
    stream.subscribe("user.created", second);
    await tick();
    const source = FakeEventSource.instances[0]!;
    source.send("not json");
    source.send({ type: "user.created" });
    source.send({ ...event("user.created"), type: 42 });
    source.send(event("user.created"));
    expect(onError).toHaveBeenCalledTimes(4);
    expect(second).toHaveBeenCalledOnce();
  });

  it("drops messages from another origin and closes the connection", async () => {
    const onError = vi.fn<(error: unknown) => void>();
    const stream = createEventStream({ tenantId: "ten_1", EventSource: FakeEventSource as never, onError });
    const handler = vi.fn<(event: FundusEvent) => void>();
    stream.subscribe("user.created", handler);
    await tick();
    const source = FakeEventSource.instances[0]!;
    source.send(event("user.created"), "https://evil.example");
    expect(handler).not.toHaveBeenCalled();
    expect(onError).toHaveBeenCalledOnce();
    expect(source.closed).toBe(true);
  });

  it.each(["", "*", "user", "user.**", "User.created", "user.created,team.*"])(
    "refuses the type %j",
    (type) => {
      const stream = createEventStream({ tenantId: "ten_1", EventSource: FakeEventSource as never });
      expect(() => stream.subscribe(type, () => {})).toThrow(/useEvents takes one event type/);
    },
  );

  it("takes only a path of the tenant origin", () => {
    for (const url of ["https://evil.example/events", "//evil.example/events", "/\t/evil.example/events"]) {
      expect(() => createEventStream({ tenantId: "ten_1", url })).toThrow(/path of the tenant origin/);
    }
  });
});
