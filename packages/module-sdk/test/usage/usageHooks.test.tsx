import { FundusError } from "@fundusstack/platform-sdk/core";
import {
  defineModule,
  definePlugin,
  type IUsage,
  type IUsageFlow,
  platformHomeWidgets,
  usePlugin,
  useUsage,
  useUsageFlow,
} from "@fundusstack/module-sdk";
import {
  createFakeUsageReceiver,
  createTestPlatform,
  type ITestPlatform,
  TestPlatformProvider,
} from "@fundusstack/module-sdk/fakes";
import { act, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

beforeEach(() => vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true));
afterEach(() => vi.unstubAllGlobals());

/** Renders in the test platform; returns what renders something else. */
async function mount(platform: ITestPlatform, element: ReactNode) {
  const root = createRoot(document.createElement("div"));
  const render = (next: ReactNode) =>
    act(async () => root.render(<TestPlatformProvider platform={platform}>{next}</TestPlatformProvider>));
  await render(element);
  return render;
}

/** A form of the flow `create_note`, whose flow the test gets. */
async function openForm() {
  const receiver = createFakeUsageReceiver();
  const test = createTestPlatform({ module: { slug: "notes" }, usageReceiver: receiver });
  const flows = new Set<IUsageFlow>();
  function Form({ isOpen }: { readonly isOpen: boolean }) {
    flows.add(useUsageFlow({ flow: "create_note", isOpen }));
    return null;
  }
  const render = await mount(test, <Form isOpen={false} />);
  const setOpen = (isOpen: boolean) => render(<Form isOpen={isOpen} />);
  await setOpen(true);
  const [flow] = flows;
  if (flow === undefined) throw new Error("The form did not render.");
  const steps = () => receiver.events.map(({ name }) => name.replace("flow_", ""));
  return { flow, flows, receiver, setOpen, unmount: () => render(null), steps };
}

describe("useUsageFlow", () => {
  it("reports the start, and the success once the server confirmed, and nothing after it", async () => {
    const { flow, flows, receiver, setOpen, steps } = await openForm();
    const send = flow.track(async (title: string, count: number) => `${title} ${count}`);
    await expect(send("Notes", 2)).resolves.toBe("Notes 2");
    flow.fail();
    await setOpen(false);
    await expect.poll(steps).toEqual(["started", "succeeded"]);
    expect(receiver.events[1]?.properties).toEqual({
      product: "notes",
      flow: "create_note",
      duration_ms: expect.any(Number),
    });
    // One object for the life of the form.
    expect(flows.size).toBe(1);
  });

  it("reports every refusal and goes on, and is cancelled when the form closes", async () => {
    const { flow, receiver, setOpen, steps } = await openForm();
    const refusal = new FundusError("forbidden", "Ada may not do this.");
    flow.fail();
    await expect(flow.track(() => Promise.reject(refusal))()).rejects.toBe(refusal);
    await setOpen(false);
    await expect.poll(steps).toEqual(["started", "failed", "failed", "cancelled"]);
    expect(receiver.events.slice(1, 3).map(({ properties }) => properties)).toMatchObject([
      { error_code: "validation_failed" },
      { error_code: "forbidden" },
    ]);
  });

  it("is cancelled when the form unmounts, and starts again when it opens again", async () => {
    const { flow, setOpen, unmount, steps } = await openForm();
    await setOpen(false);
    await setOpen(true);
    flow.succeed();
    await setOpen(false);
    await setOpen(true);
    await unmount();
    await expect
      .poll(steps)
      .toEqual(["started", "cancelled", "started", "succeeded", "started", "cancelled"]);
  });

  it("waits for the answer when the form closes while a change is sent", async () => {
    const { flow, setOpen, steps } = await openForm();
    let answer: () => void = () => undefined;
    const sent = flow.track(() => new Promise<void>((resolve) => (answer = resolve)))();
    await setOpen(false);
    await expect.poll(steps).toEqual(["started"]);
    answer();
    await sent;
    await expect.poll(steps).toEqual(["started", "succeeded"]);
  });

  it("is cancelled after the refusal of a change that was sent before the form closed", async () => {
    const { flow, setOpen, steps } = await openForm();
    let refuse: (error: Error) => void = () => undefined;
    const sent = flow.track(() => new Promise<void>((_, reject) => (refuse = reject)))();
    await setOpen(false);
    refuse(new Error("Refused."));
    await expect(sent).rejects.toThrow("Refused.");
    await expect.poll(steps).toEqual(["started", "failed", "cancelled"]);
  });

  it("reports nothing while the form is closed, but still sends", async () => {
    const { flow, setOpen, steps } = await openForm();
    await setOpen(false);
    await expect(flow.track(async () => "saved")()).resolves.toBe("saved");
    await expect.poll(steps).toEqual(["started", "cancelled"]);
  });
});

describe("useUsage", () => {
  it("reports actions and errors as the calling module, and does nothing without a receiver", async () => {
    const receiver = createFakeUsageReceiver();
    let usage: IUsage | undefined;
    function Probe() {
      usage = useUsage();
      return null;
    }
    await mount(createTestPlatform({ module: { slug: "notes" }, usageReceiver: receiver }), <Probe />);
    usage?.reportAction({ name: "flow_started", flow: "create_note" });
    usage?.reportError(new RangeError("Ada"));
    await expect
      .poll(() => receiver.events)
      .toMatchObject([
        { name: "flow_started", properties: { product: "notes", flow: "create_note" } },
        { name: "interface_error", properties: { product: "notes", error_name: "RangeError" } },
      ]);
    expect(JSON.stringify(receiver.events)).not.toContain("Ada");

    await mount(createTestPlatform(), <Probe />);
    expect(() => usage?.reportError(new Error("Ada"))).not.toThrow();
  });

  it("takes only names that are written in the code", () => {
    /** Never called: TypeScript checks it. */
    function check({ reportAction }: IUsage, flow: string): void {
      // @ts-expect-error a text that is known only at runtime
      reportAction({ name: "flow_started", flow });
      // @ts-expect-error a property the event does not have
      reportAction({ name: "flow_started", flow: "create_note", title: "Ada" });
      // @ts-expect-error an unknown action
      reportAction({ name: "clicked", flow: "create_note" });
    }
    expect(check).toBeTypeOf("function");
  });
});

describe("a component plugin that crashes", () => {
  it("is reported as an error of its module", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const receiver = createFakeUsageReceiver();
    const test = createTestPlatform({ usageReceiver: receiver });
    function Crash(): never {
      throw new TypeError("Ada");
    }
    await test.register(
      defineModule({
        slug: "notes",
        version: "1.0.0",
        plugins: [definePlugin(platformHomeWidgets, { load: async () => Crash })],
      }),
    );
    function Widgets() {
      return usePlugin(platformHomeWidgets).map(({ key, Component }) => (
        <div key={key}>
          <Component />
        </div>
      ));
    }
    await mount(test, <Widgets />);
    await expect
      .poll(() => receiver.events)
      .toMatchObject([
        { name: "interface_error", properties: { product: "notes", error_name: "TypeError" } },
      ]);
  });
});
