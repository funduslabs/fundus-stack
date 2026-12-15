// @vitest-environment node
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { handlersOf } from "@fundusstack/storybook";

describe("handlersOf", () => {
  const servers = http.get("/api/servers", () => HttpResponse.json([]));
  const teams = http.get("/api/teams", () => HttpResponse.json([]));

  it("flattens the handlers of a story given as a list or as lists by name", () => {
    expect(handlersOf({ handlers: [servers, teams] })).toEqual([servers, teams]);
    expect(handlersOf({ handlers: { servers: [servers], teams: [teams] } })).toEqual([servers, teams]);
  });

  it("has none for a story without the parameter", () => {
    expect(handlersOf(undefined)).toEqual([]);
    expect(handlersOf({})).toEqual([]);
  });
});
