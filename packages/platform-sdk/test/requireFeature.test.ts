import type { IApiError } from "@fundusstack/platform-sdk/api";
import type { IResult } from "@fundusstack/platform-sdk/core";
import { delay, http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { createPlatformClient, createRequireFeature, type IPlatformClient } from "@fundusstack/platform-sdk";
import { API, OTHER_TENANT, PLATFORM_URL, refused, TENANT, transportOf } from "./support/platformStub.ts";

/** The address of the demo mode. */
const DEMO_MODE = `${API}/organization/demo-mode`;

const demoFeatures = [
  { name: "import_files", title: { en: "Import files", de: "Dateien importieren" } },
  { name: "connect_calendar", title: { en: "Connect a calendar", de: "Kalender verbinden" } },
] as const;

const requireFeature = createRequireFeature(demoFeatures);

const server = setupServer();
beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterEach(() => {
  vi.useRealTimers();
  server.resetHandlers();
});
afterAll(() => server.close());

/** The platform client of a caller of a tenant. */
function callerOf(tenantId = TENANT): IPlatformClient {
  return createPlatformClient({ platformUrl: PLATFORM_URL, transport: transportOf(tenantId, tenantId) });
}

/** The answer of the platform for a tenant. */
function demoMode(attributes: object, id = TENANT): Response {
  return HttpResponse.json({ data: { type: "demo-modes", id, attributes } });
}

/** The code and status a refused feature is answered with, or `on`. */
function outcomeOf(result: IResult<void, IApiError>): unknown {
  return result.isOk ? "on" : { code: result.error.code, status: result.error.status };
}

const OFF = { code: "feature_off_in_demo", status: 403 };
const UNKNOWN = { code: "demo_mode_unknown", status: 503 };

describe("demoMode.get", () => {
  it("reads the state of the caller's tenant", async () => {
    const attributes = {
      isActive: true,
      offFeatures: ["notes.import_files"],
      contactUrl: "https://example.com/contact",
      isContactReported: true,
    };
    server.use(http.get(DEMO_MODE, () => demoMode(attributes)));
    expect(await callerOf().demoMode.get()).toEqual({ isOk: true, value: { id: TENANT, ...attributes } });
  });

  it("reads when a demo was handed over and how many people it has had", async () => {
    const attributes = {
      isActive: true,
      offFeatures: [],
      handedOverAt: "2026-12-01T08:00:00.000Z",
      peopleCount: 11,
    };
    server.use(http.get(DEMO_MODE, () => demoMode(attributes)));
    expect(await callerOf().demoMode.get()).toEqual({ isOk: true, value: { id: TENANT, ...attributes } });
  });

  it("leaves out what the platform does not say", async () => {
    server.use(http.get(DEMO_MODE, () => demoMode({ isActive: true, offFeatures: [] })));
    const mode = await callerOf().demoMode.get();
    expect(mode).toEqual({ isOk: true, value: { id: TENANT, isActive: true, offFeatures: [] } });
  });

  it.each([{ handedOverAt: "yesterday" }, { peopleCount: -1 }, { peopleCount: "3" }, { peopleCount: null }])(
    "is an error for the unreadable value %j",
    async (value) => {
      server.use(http.get(DEMO_MODE, () => demoMode({ isActive: true, offFeatures: [], ...value })));
      expect((await callerOf().demoMode.get()).isOk).toBe(false);
    },
  );
});

describe("createRequireFeature", () => {
  it("lets a tenant that is no demo go on", async () => {
    server.use(http.get(DEMO_MODE, () => demoMode({ isActive: false, offFeatures: [] })));
    expect(outcomeOf(await requireFeature(callerOf(), "import_files"))).toBe("on");
  });

  it("refuses a demo, also a feature that the platform does not list yet", async () => {
    server.use(http.get(DEMO_MODE, () => demoMode({ isActive: true, offFeatures: ["notes.import_files"] })));
    expect(outcomeOf(await requireFeature(callerOf(), "import_files"))).toEqual(OFF);
    expect(outcomeOf(await requireFeature(callerOf(), "connect_calendar"))).toEqual(OFF);
  });

  it("asks for the tenant of the caller on every use and keeps no answer", async () => {
    const asked: string[] = [];
    let isActive = false;
    server.use(
      http.get(DEMO_MODE, ({ request }) => {
        const tenantId = request.headers.get("authorization")?.replace("Bearer ", "") ?? "";
        asked.push(tenantId);
        return demoMode({ isActive: isActive && tenantId === TENANT, offFeatures: [] }, tenantId);
      }),
    );
    expect(outcomeOf(await requireFeature(callerOf(), "import_files"))).toBe("on");
    isActive = true;
    expect(outcomeOf(await requireFeature(callerOf(), "import_files"))).toEqual(OFF);
    expect(outcomeOf(await requireFeature(callerOf(OTHER_TENANT), "import_files"))).toBe("on");
    expect(asked).toEqual([TENANT, TENANT, OTHER_TENANT]);
  });

  it.each([
    ["a platform that does not know the demo mode", () => refused(404, "not_found")],
    ["a refused credential", () => refused(401, "unauthenticated")],
    ["a refused caller", () => refused(403, "forbidden")],
    ["a failing platform", () => refused(503, "unavailable")],
    ["a broken connection", () => HttpResponse.error()],
    ["an answer that is no JSON", () => new HttpResponse("<html>", { status: 200 })],
    ["an answer without the state", () => demoMode({ offFeatures: [] })],
    ["a state that is no boolean", () => demoMode({ isActive: "false", offFeatures: [] })],
    ["another resource", () => HttpResponse.json({ data: { type: "organizations", id: TENANT } })],
  ])("refuses the feature as unknown after %s", async (_name, answer) => {
    server.use(http.get(DEMO_MODE, answer));
    expect(outcomeOf(await requireFeature(callerOf(), "import_files"))).toEqual(UNKNOWN);
  });

  it("refuses the feature as unknown when the platform does not answer in time", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    let hasAsked = false;
    server.use(
      http.get(DEMO_MODE, async () => {
        hasAsked = true;
        await delay("infinite");
        return demoMode({ isActive: false, offFeatures: [] });
      }),
    );
    const refusedFeature = requireFeature(callerOf(), "import_files");
    await vi.waitUntil(() => hasAsked);
    await vi.advanceTimersByTimeAsync(5_000);
    expect(outcomeOf(await refusedFeature)).toEqual(UNKNOWN);
  });

  it("passes on when to try again", async () => {
    server.use(http.get(DEMO_MODE, () => refused(429, "rate_limited", { "retry-after": "7" })));
    const result = await requireFeature(callerOf(), "import_files");
    expect(result).toMatchObject({ isOk: false, error: { code: "demo_mode_unknown", retryAfter: 7 } });
  });

  it("takes only declared names", async () => {
    server.use(http.get(DEMO_MODE, () => demoMode({ isActive: false, offFeatures: [] })));
    // @ts-expect-error `import_file` is not declared
    expect(outcomeOf(await requireFeature(callerOf(), "import_file"))).toEqual({
      code: "internal",
      status: 500,
    });
    // @ts-expect-error a product that declares nothing has no name to ask for
    await createRequireFeature([])(callerOf(), "import_files");
  });
});
