// @vitest-environment node
import { handlersOf, mockApiLoader } from "@fundusstack/module-sdk/fakes";
import { setupMockApi } from "@fundusstack/module-sdk/vitest";
import { MOCK_API_DELAY_MS } from "../src/modules/mockApi/constants/MOCK_API_DELAY_MS.ts";
import { MOCK_API_SLOW_DELAY_MS } from "../src/modules/mockApi/constants/MOCK_API_SLOW_DELAY_MS.ts";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

setupMockApi();

const servers = http.get("http://localhost/api/servers", () => HttpResponse.json(["srv_1"]));
const teams = http.get("http://localhost/api/teams", () => HttpResponse.json(["platform"]));

describe("handlersOf", () => {
  it("flattens the handlers of a story given as a list or as lists by name", () => {
    expect(handlersOf({ handlers: [servers, teams] })).toEqual([servers, teams]);
    expect(handlersOf({ handlers: { servers: [servers], teams: [teams] } })).toEqual([servers, teams]);
  });

  it("has none for a story without the parameter", () => {
    expect(handlersOf(undefined)).toEqual([]);
    expect(handlersOf({})).toEqual([]);
  });
});

describe("mockApiLoader", () => {
  it("answers the story's requests with its handlers, in Vitest with the server of setupMockApi", async () => {
    await mockApiLoader({ parameters: { mockApi: { handlers: { servers: [servers] } } } });
    const response = await fetch("http://localhost/api/servers");
    expect(await response.json()).toEqual(["srv_1"]);
  });

  it("starts every story with only its own handlers", async () => {
    await mockApiLoader({ parameters: { mockApi: { handlers: [teams] } } });
    expect(await (await fetch("http://localhost/api/teams")).json()).toEqual(["platform"]);
    await expect(fetch("http://localhost/api/servers")).rejects.toThrow("fetch failed");
    await mockApiLoader({ parameters: {} });
    await expect(fetch("http://localhost/api/teams")).rejects.toThrow("fetch failed");
  });

  it("holds every answer for a short time with isDelayed, and still answers it", async () => {
    await mockApiLoader({ parameters: { mockApi: { handlers: [servers], isDelayed: true } } });
    const start = performance.now();
    const response = await fetch("http://localhost/api/servers");
    expect(await response.json()).toEqual(["srv_1"]);
    // A timer may fire a little early.
    expect(performance.now() - start).toBeGreaterThanOrEqual(MOCK_API_DELAY_MS.min - 5);
  });

  it("is slow with the global of the Storybook, only when it is delayed", async () => {
    const slow = { mockApi: "slow" };
    await mockApiLoader({ parameters: { mockApi: { handlers: [servers] } }, globals: slow });
    const start = performance.now();
    await fetch("http://localhost/api/servers");
    expect(performance.now() - start).toBeLessThan(MOCK_API_SLOW_DELAY_MS.min);
  });
});
