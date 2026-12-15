import { act, cleanup, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, expectTypeOf, it } from "vitest";
import { type IServerEventEnvelope, type Platform, useEvent, usePublish } from "@fundusstack/module-sdk";
import { createPlatform, PlatformProvider, PlatformRuntimeProvider } from "@fundusstack/module-sdk/host";
import { createTestPlatform, type ITestPlatform } from "@fundusstack/module-sdk/testing";
import { handoffOpened, handoffOpenRequested, userDeleted } from "./fixtures/handoff/events.ts";

/** The platform object of another module on the same page as `test`. */
function moduleOf(slug: string): Platform {
  return createPlatform({
    principal: { id: "usr_test", type: "user", displayName: "Test User" },
    tenant: { id: "ten_test", name: "Test organization" },
    module: { slug, name: slug, version: "1.0.0" },
    permissions: [],
    toast: () => {},
  });
}

/** Publishes `handoffOpenRequested` and `handoffOpened` from a button, and shows the results. */
function Publisher() {
  const publish = usePublish();
  const [results, setResults] = useState<string[]>([]);
  const send = (event: typeof handoffOpened) => {
    const result = publish(event, { handoffId: "hnd_1" });
    setResults((previous) => [...previous, result.isOk ? "ok" : result.error.code]);
  };
  return (
    <>
      <button type="button" onClick={() => send(handoffOpenRequested)}>
        request
      </button>
      <button type="button" onClick={() => send(handoffOpened)}>
        emit
      </button>
      <output>{results.join(",")}</output>
    </>
  );
}

/** Receives both browser events and the server event. */
function Receiver({ seen }: { readonly seen: string[] }) {
  useEvent(handoffOpenRequested, ({ handoffId }) => void seen.push(`requested:${handoffId}`));
  useEvent(handoffOpened, ({ handoffId }) => void seen.push(`opened:${handoffId}`));
  useEvent(userDeleted, ({ data, tenantId }) => void seen.push(`deleted:${data.userId}@${tenantId}`));
  return null;
}

/** Renders `children` as the module `slug`, on the page of `test`. */
function As({ test, slug, children }: { test: ITestPlatform; slug: string; children: React.ReactNode }) {
  const [platform] = useState(() => moduleOf(slug));
  return (
    <PlatformRuntimeProvider runtime={test.runtime}>
      <PlatformProvider platform={platform}>{children}</PlatformProvider>
    </PlatformRuntimeProvider>
  );
}

function renderPage(publisher: string) {
  const test = createTestPlatform();
  const seen: string[] = [];
  render(
    <>
      <As test={test} slug={publisher}>
        <Publisher />
      </As>
      <As test={test} slug="mcp-gateway">
        <Receiver seen={seen} />
      </As>
    </>,
  );
  return { test, seen };
}

afterEach(cleanup);

describe("the events of the vault note Module SDK", () => {
  it("are typed from their definitions", () => {
    expectTypeOf<Parameters<Parameters<typeof useEvent<typeof handoffOpened>>[1]>[0]>().toEqualTypeOf<{
      handoffId: string;
    }>();
    expectTypeOf<Parameters<Parameters<typeof useEvent<typeof userDeleted>>[1]>[0]>().toEqualTypeOf<
      IServerEventEnvelope<{ userId: string }>
    >();
    expectTypeOf(handoffOpened.direction).toEqualTypeOf<"emitted" | "accepted">();
  });

  it("an accepted event: anyone publishes it, every receiver in the tab gets it", () => {
    const { seen } = renderPage("x-costs");
    act(() => screen.getByRole("button", { name: "request" }).click());
    expect(seen).toEqual(["requested:hnd_1"]);
    expect(screen.getByRole("status").textContent).toBe("ok");
  });

  it("an emitted event: its owner publishes it, every receiver in the tab gets it", () => {
    const { seen } = renderPage("handoff");
    act(() => screen.getByRole("button", { name: "emit" }).click());
    expect(seen).toEqual(["opened:hnd_1"]);
    expect(screen.getByRole("status").textContent).toBe("ok");
  });

  it("refuses an emitted event of another module: nobody receives it", () => {
    const { seen } = renderPage("x-costs");
    act(() => screen.getByRole("button", { name: "emit" }).click());
    expect(seen).toEqual([]);
    expect(screen.getByRole("status").textContent).toBe("forbidden");
  });

  it("refuses to publish a server event, and delivers it from the realtime channel", () => {
    const { test, seen } = renderPage("platform");
    const publish = (platform: Platform) => test.runtime.bus.publish(platform.module.slug, userDeleted, {});
    expect(publish(moduleOf("platform"))).toMatchObject({ isOk: false, error: { code: "forbidden" } });
    act(() => void test.emit({ type: "platform.user.deleted", data: { userId: "usr_9" } }));
    act(
      () => void test.emit({ type: "platform.user.deleted", data: { userId: "usr_8" }, tenantId: "ten_x" }),
    );
    expect(seen).toEqual(["deleted:usr_9@ten_test"]);
  });

  it("has no replay: a receiver mounted later gets nothing, an unmounted one nothing more", () => {
    const test = createTestPlatform();
    test.publish(handoffOpened, { handoffId: "hnd_1" });
    const seen: string[] = [];
    const view = render(
      <As test={test} slug="mcp-gateway">
        <Receiver seen={seen} />
      </As>,
    );
    act(() => test.publish(handoffOpened, { handoffId: "hnd_2" }));
    view.unmount();
    test.publish(handoffOpened, { handoffId: "hnd_3" });
    expect(seen).toEqual(["opened:hnd_2"]);
  });

  it("keeps a failing handler from affecting anybody else", () => {
    const test = createTestPlatform();
    const seen: string[] = [];
    function Failing() {
      useEvent(handoffOpened, () => {
        throw new Error("boom");
      });
      return null;
    }
    render(
      <As test={test} slug="mcp-gateway">
        <Failing />
        <Receiver seen={seen} />
      </As>,
    );
    act(() => test.publish(handoffOpened, { handoffId: "hnd_1" }));
    expect(seen).toEqual(["opened:hnd_1"]);
    expect(test.errors).toEqual([new Error("boom")]);
  });

  it("refuses an event that another copy of the SDK defined", () => {
    const test = createTestPlatform();
    const copy = { ...handoffOpenRequested };
    expect(test.runtime.bus.publish("x-costs", copy, { handoffId: "hnd_1" })).toMatchObject({
      isOk: false,
      error: { code: "bad_request" },
    });
  });
});
