import { describe, expect, expectTypeOf, it } from "vitest";
import type { IServerEventEnvelope, Platform, useEvent } from "@fundusstack/module-sdk";
import { createPlatform } from "@fundusstack/module-sdk/host";
import { createTestPlatform } from "@fundusstack/module-sdk/testing";
import { handoffOpened, handoffOpenRequested, userDeleted } from "./fixtures/handoff/events.ts";

// How modules publish and receive them in a page is tested by the module tests of PlatformRuntimeProvider.

/** The platform object of another module on the same page as the test platform. */
function moduleOf(slug: string): Platform {
  return createPlatform({
    principal: { id: "usr_test", type: "user", displayName: "Test User" },
    tenant: { id: "ten_test", name: "Test organization" },
    module: { slug, name: slug, version: "1.0.0" },
    permissions: [],
    toast: () => {},
  });
}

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

  it("refuses to publish a server event: only the realtime channel delivers it", () => {
    const test = createTestPlatform();
    const publish = (platform: Platform) => test.runtime.bus.publish(platform.module.slug, userDeleted, {});
    expect(publish(moduleOf("platform"))).toMatchObject({ isOk: false, error: { code: "forbidden" } });
  });

  it("refuses an emitted event of another module", () => {
    const test = createTestPlatform();
    expect(test.runtime.bus.publish("x-costs", handoffOpened, { handoffId: "hnd_1" })).toMatchObject({
      isOk: false,
      error: { code: "forbidden" },
    });
    expect(test.runtime.bus.publish("x-costs", handoffOpenRequested, { handoffId: "hnd_1" })).toMatchObject({
      isOk: true,
    });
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
