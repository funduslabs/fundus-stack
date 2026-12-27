import { createLogger, type ILogEntry } from "@fundusstack/platform-sdk/core";
import { H3 } from "h3";
import { afterEach, describe, expect, it, vi } from "vitest";
import { logProcessErrors } from "@fundusstack/server-sdk/http";

const cleanUps: (() => void)[] = [];
afterEach(() => {
  for (const cleanUp of cleanUps.splice(0)) cleanUp();
  vi.restoreAllMocks();
});

function setUp() {
  const entries: ILogEntry[] = [];
  const logger = createLogger({
    service: { name: "service-test", version: "0.0.0" },
    sink: (entry) => entries.push(entry),
  });
  const h3 = new H3({ onError: () => new Response(null, { status: 500 }) });
  cleanUps.push(logProcessErrors({ nitroApp: { h3 }, logger }));
  return { entries, h3 };
}

describe("logProcessErrors", () => {
  it("logs an unhandled rejection and an uncaught exception without their message", () => {
    const { entries } = setUp();
    // Called directly: emitting the events would reach the test runner's own handlers too.
    process.listeners("unhandledRejection").at(-1)?.(new Error("text of the rejection"), Promise.resolve());
    process.listeners("uncaughtException").at(-1)?.(
      new TypeError("text of the exception"),
      "uncaughtException",
    );
    expect(entries).toMatchObject([
      { level: "error", msg: "unhandled rejection", error: { name: "Error" } },
      { level: "error", msg: "uncaught exception", error: { name: "TypeError" } },
    ]);
    expect(JSON.stringify(entries)).not.toContain("text of the");
  });

  it("keeps h3 from printing an error before the error handler gets it", async () => {
    const { h3 } = setUp();
    const printed = vi.spyOn(console, "error").mockImplementation(() => {});
    h3.get("/broken", () => {
      throw new Error("database gone");
    });
    expect((await h3.request("/broken")).status).toBe(500);
    expect(printed).not.toHaveBeenCalled();
  });
});
