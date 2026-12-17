// @vitest-environment node
import { setupMockApi } from "@fundusstack/module-sdk/vitest";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

const server = setupMockApi();

describe("setupMockApi", () => {
  it("answers a request with the handlers a test adds", async () => {
    server.use(http.get("http://localhost/api/teams", () => HttpResponse.json(["platform"])));
    const response = await fetch("http://localhost/api/teams");
    expect(await response.json()).toEqual(["platform"]);
    server.resetHandlers();
  });

  it("fails a request below /api/ that no handler answers", async () => {
    await expect(fetch("http://localhost/api/teams")).rejects.toThrow("fetch failed");
  });
});
