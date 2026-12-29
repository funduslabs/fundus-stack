import { FundusError } from "@fundusstack/platform-sdk/core";
import {
  defineModule,
  definePlugin,
  type IConnectUsageReceiver,
  type IUsageReceiver,
  platformUsageReceivers,
} from "@fundusstack/module-sdk";
import { createFakeUsageReceiver, createTestPlatform } from "@fundusstack/module-sdk/fakes";
import { createPlatformRuntime, SDK_VERSION } from "@fundusstack/module-sdk/host";
import { describe, expect, it, vi } from "vitest";

const SERVER = { slug: "gateway", route: "/gateway/servers/{serverId}", isRecordable: false };

/** Waits until every event that was reported has arrived. */
const delivered = () => new Promise((resolve) => setTimeout(resolve, 5));

/** A test platform with a fake receiver. */
function withReceiver() {
  const receiver = createFakeUsageReceiver();
  const test = createTestPlatform({ usageReceiver: receiver });
  return { receiver, test, usage: test.runtime.usage };
}

/** An error with this stack. */
function errorWith(stack: string, message = ""): Error {
  const error = new TypeError(message);
  error.stack = stack;
  return error;
}

/** The properties the only event has. */
async function onlyPropertiesOf(receiver: ReturnType<typeof createFakeUsageReceiver>) {
  await delivered();
  expect(receiver.events).toHaveLength(1);
  return receiver.events[0]?.properties;
}

describe("the usage events of a page", () => {
  it("reach a receiver with time, version and properties: the page, the steps of a flow and an error", async () => {
    const { receiver, usage } = withReceiver();
    usage.announcePage(SERVER);
    usage.showPage(SERVER);
    usage.reportAction("gateway", { name: "flow_started", flow: "register_server" });
    usage.reportAction("gateway", { name: "flow_failed", flow: "register_server" });
    usage.reportAction("gateway", {
      name: "flow_failed",
      flow: "register_server",
      error: new FundusError("forbidden", "Ada may not do this."),
    });
    usage.reportAction("gateway", { name: "flow_failed", flow: "register_server", error: new Error("Ada") });
    usage.reportAction("gateway", { name: "flow_succeeded", flow: "register_server", durationMs: 12.6 });
    usage.reportAction("gateway", {
      name: "flow_cancelled",
      flow: "register_server",
      durationMs: Number.NaN,
    });
    const flow = { product: "gateway", flow: "register_server" };
    await delivered();
    expect(receiver.pages).toEqual([{ product: "gateway", route: SERVER.route, isRecordable: false }]);
    expect(receiver.events.map(({ name, properties }) => ({ name, properties }))).toEqual([
      { name: "page_viewed", properties: { product: "gateway", route: SERVER.route } },
      { name: "flow_started", properties: flow },
      { name: "flow_failed", properties: { ...flow, error_code: "validation_failed" } },
      { name: "flow_failed", properties: { ...flow, error_code: "forbidden" } },
      { name: "flow_failed", properties: { ...flow, error_code: "unknown" } },
      { name: "flow_succeeded", properties: { ...flow, duration_ms: 13 } },
      { name: "flow_cancelled", properties: { ...flow, duration_ms: 0 } },
    ]);
    for (const { time, version } of receiver.events) {
      expect(new Date(time).toISOString()).toBe(time);
      expect(version).toBe(SDK_VERSION);
    }
  });

  it("go nowhere without a receiver, and one that comes later learns only the page people are on", async () => {
    const { usage } = createPlatformRuntime({ language: "en", theme: "light" });
    const stack = vi.fn<() => string>(() => "");
    usage.showPage({ slug: "platform", route: "/", isRecordable: false });
    usage.reportError("gateway", Object.defineProperty(new Error("Ada"), "stack", { get: stack }));
    usage.reportAction("gateway", { name: "flow_started", flow: "register_server" });
    usage.announcePage(SERVER);
    usage.showPage(SERVER);
    const receiver = createFakeUsageReceiver();
    const remove = usage.addReceiver(receiver);
    await delivered();
    expect(stack).not.toHaveBeenCalled();
    expect(receiver.pages).toHaveLength(1);
    expect(receiver.events).toMatchObject([{ name: "page_viewed", properties: { route: SERVER.route } }]);

    usage.reportAction("gateway", { name: "flow_started", flow: "register_server" });
    remove();
    await delivered();
    expect(receiver.events).toHaveLength(1);
  });

  it("does not count a page as viewed that was only announced", async () => {
    const { usage } = createPlatformRuntime({ language: "en", theme: "light" });
    usage.announcePage(SERVER);
    const receiver = createFakeUsageReceiver();
    usage.addReceiver(receiver);
    await delivered();
    expect([receiver.pages.length, receiver.events.length]).toEqual([1, 0]);
  });

  it("a receiver that throws, rejects or never answers affects neither the caller nor another receiver", async () => {
    const { receiver, test, usage } = withReceiver();
    const failure = new Error("The receiver is broken.");
    const broken: IUsageReceiver[] = [
      {
        onPageAnnounced: () => {
          throw failure;
        },
        onEvent: () => {
          throw failure;
        },
      },
      { onEvent: () => Promise.reject(failure) },
      { onEvent: () => new Promise(() => {}) },
    ];
    for (const other of broken) usage.addReceiver(other);
    usage.announcePage(SERVER);
    usage.showPage(SERVER);
    // The caller goes on before any receiver gets the event.
    expect(receiver.events).toEqual([]);
    await delivered();
    expect(receiver.events).toHaveLength(1);
    expect(test.errors).toEqual([failure, failure, failure]);
  });

  it("drops what is no action and a flow that is no name", async () => {
    const { receiver, usage } = withReceiver();
    usage.reportAction("gateway", { name: "clicked", flow: "register_server" });
    for (const flow of ["Ada Lovelace", "ada@example.com", "", "a".repeat(65)]) {
      usage.reportAction("gateway", { name: "flow_started", flow });
    }
    await delivered();
    expect(receiver.events).toEqual([]);
  });

  it("names neither a customer's module nor its pages, flows and errors", async () => {
    const { receiver, usage } = withReceiver();
    usage.announcePage({ slug: "x-acme", route: "/x-acme/invoices/{id}", isRecordable: false });
    usage.showPage({ slug: "x-acme", route: "/x-acme/invoices/{id}", isRecordable: false });
    usage.reportAction("x-acme", { name: "flow_started", flow: "pay_acme" });
    usage.reportError("x-acme", new TypeError("Ada"));
    usage.reportError(undefined, new TypeError("Ada"));
    await delivered();
    expect(receiver.pages).toEqual([{ product: "customer_module", isRecordable: false }]);
    expect(receiver.events.map(({ name, properties }) => ({ name, properties }))).toEqual([
      { name: "page_viewed", properties: { product: "customer_module" } },
      { name: "interface_error", properties: { product: "customer_module" } },
      { name: "interface_error", properties: { product: "customer_module" } },
    ]);
  });
});

describe("an error of the interface", () => {
  it("has the route, the name, the code and the frames of Chromium, without message, host and query", async () => {
    const { receiver, usage } = withReceiver();
    usage.announcePage(SERVER);
    const message = "Ada's token is wrong\n    at Ada (https://acme.example/ada.js:1:1)";
    const error = new FundusError("unauthenticated", message);
    error.stack = [
      `FundusError: ${message}`,
      "    at async load (https://acme.example/static/js/index.4f2a.js?v=7:12:34)",
      "    at Object.<anonymous> (https://acme.example/_modules/gateway/static/js/1.js:3:4)",
      "    at Ada Lovelace (https://acme.example/static/js/2.js:5:6)",
      "    at https://acme.example/static/js/3.js:7:8",
      "    at pay (https://acme.example/_modules/x-acme/static/js/4.js:9:9)",
      "    at inline (https://acme.example/organization/users/0190:1:1)",
      "    at content (chrome-extension://abcdef/content.js:1:1)",
      "    at Array.map (<anonymous>)",
    ].join("\n");
    usage.reportError("gateway", error);
    expect(await onlyPropertiesOf(receiver)).toEqual({
      product: "gateway",
      route: SERVER.route,
      error_name: "FundusError",
      error_code: "unauthenticated",
      stack: [
        "at async load (/static/js/index.4f2a.js:12:34)",
        "at Object.<anonymous> (/_modules/gateway/static/js/1.js:3:4)",
        "at <anonymous> (/static/js/2.js:5:6)",
        "at <anonymous> (/static/js/3.js:7:8)",
      ].join("\n"),
    });
  });

  it("has the frames of Firefox and Safari", async () => {
    const { receiver, usage } = withReceiver();
    const stack =
      "render@https://acme.example/static/js/1.js:3:4\n@https://acme.example/static/js/2.js:5:6\n";
    usage.reportError(undefined, errorWith(stack, "Ada"));
    expect(await onlyPropertiesOf(receiver)).toEqual({
      product: "platform",
      error_name: "TypeError",
      stack: "at render (/static/js/1.js:3:4)\nat <anonymous> (/static/js/2.js:5:6)",
    });
  });

  it("reports no text that was thrown, or set as a name or a code", async () => {
    const { receiver, usage } = withReceiver();
    const named = Object.assign(errorWith(""), { name: "Ada Lovelace", code: "Ada Lovelace" });
    usage.reportError("gateway", named);
    usage.reportError("gateway", "Ada Lovelace");
    usage.reportError("gateway", null);
    await delivered();
    const properties = { product: "gateway", error_name: "Error", stack: "" };
    expect(receiver.events.map((event) => event.properties)).toEqual([properties, properties, properties]);
  });
});

describe("a plugin of platformUsageReceivers", () => {
  /** A module with a receiver for users with a permission. */
  const moduleWith = (load: () => Promise<IUsageReceiver | IConnectUsageReceiver>) =>
    defineModule({
      slug: "notes",
      version: "1.0.0",
      plugins: [
        definePlugin(platformUsageReceivers, {
          isEnabled: ({ permissions }) => permissions.has("notes.use"),
          load,
        }),
      ],
    });

  it("receives the events while it is enabled", async () => {
    const receiver = createFakeUsageReceiver();
    const test = createTestPlatform();
    const { usage } = test.runtime;
    await test.register(moduleWith(async () => receiver));
    usage.showPage(SERVER);
    await delivered();
    expect(receiver.events).toEqual([]);

    test.setPermissions(["notes.use"]);
    await expect.poll(() => receiver.events.map(({ name }) => name)).toEqual(["page_viewed"]);
    usage.reportAction("gateway", { name: "flow_started", flow: "register_server" });
    await expect.poll(() => receiver.events.length).toBe(2);

    test.setPermissions([]);
    usage.reportAction("gateway", { name: "flow_started", flow: "register_server" });
    await delivered();
    expect(receiver.events).toHaveLength(2);
  });

  it("gets nothing when it was switched off while it was loading", async () => {
    const receiver = createFakeUsageReceiver();
    const test = createTestPlatform({ permissions: ["notes.use"] });
    let finish: (receiver: IUsageReceiver) => void = () => undefined;
    await test.register(moduleWith(() => new Promise((resolve) => (finish = resolve))));
    test.setPermissions([]);
    finish(receiver);
    await delivered();
    test.runtime.usage.showPage(SERVER);
    await delivered();
    expect(receiver.events).toEqual([]);
  });

  it("connects a receiver only when it wants to, which then gets the open page and nothing from before", async () => {
    const receiver = createFakeUsageReceiver();
    const test = createTestPlatform({ permissions: ["notes.use"] });
    const { usage } = test.runtime;
    let connect: Parameters<IConnectUsageReceiver>[0] | undefined;
    await test.register(moduleWith(async () => (given) => void (connect = given)));
    await expect.poll(() => connect).toBeDefined();
    usage.showPage({ ...SERVER, route: "/gateway/servers" });
    usage.reportAction("gateway", { name: "flow_started", flow: "register_server" });
    usage.showPage(SERVER);
    await delivered();
    expect([receiver.pages, receiver.events]).toEqual([[], []]);

    const disconnect = connect?.(receiver);
    await delivered();
    expect(receiver.pages).toEqual([{ product: "gateway", route: SERVER.route, isRecordable: false }]);
    expect(receiver.events.map(({ name }) => name)).toEqual(["page_viewed"]);

    disconnect?.();
    usage.showPage(SERVER);
    await delivered();
    expect(receiver.events).toHaveLength(1);

    connect?.(receiver);
    await delivered();
    expect(receiver.pages).toHaveLength(2);

    // The module is switched off: what it connected gets nothing, and it can connect nothing more.
    test.setPermissions([]);
    connect?.(receiver);
    usage.showPage(SERVER);
    await delivered();
    expect(receiver.events).toHaveLength(2);
  });

  it("whose function throws or connects something else is reported and affects nobody", async () => {
    const failure = new Error("no answer");
    const test = createTestPlatform({ permissions: ["notes.use"] });
    await test.register(moduleWith(async () => () => Promise.reject(failure)));
    await expect.poll(() => test.errors).toEqual([failure]);
    const other = createTestPlatform({ permissions: ["notes.use"] });
    await other.register(moduleWith(async () => (connect) => void connect(JSON.parse("{}"))));
    await expect.poll(() => other.errors).toMatchObject([{ code: "invalid_config" }]);
  });

  it("is left out when it cannot be loaded or loads something else", async () => {
    const test = createTestPlatform({ permissions: ["notes.use"] });
    const failure = new Error("The file is gone.");
    await test.register(moduleWith(() => Promise.reject(failure)));
    await expect.poll(() => test.errors).toEqual([failure]);
    const other = createTestPlatform({ permissions: ["notes.use"] });
    await other.register(moduleWith(async () => JSON.parse("{}")));
    await expect.poll(() => other.errors).toMatchObject([{ code: "invalid_config" }]);
  });
});
