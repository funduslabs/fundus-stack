import { describe, expect, it } from "vitest";
import { z } from "zod";
import {
  createEvent,
  createId,
  createLogger,
  FundusError,
  idPrefix,
  isFundusError,
  type LogEntry,
  loadConfig,
} from "./index.ts";

function catchError(fn: () => unknown): unknown {
  try {
    fn();
  } catch (error) {
    return error;
  }
  throw new Error("Expected function to throw");
}

describe("createId", () => {
  it("prefixes ids and sorts them by creation time", () => {
    const earlier = createId("evt", 1_700_000_000_000);
    const later = createId("evt", 1_700_000_000_001);
    expect(earlier).toMatch(/^evt_[0-9a-z]{26}$/);
    expect(idPrefix(earlier)).toBe("evt");
    expect(earlier < later).toBe(true);
  });

  it("rejects invalid prefixes", () => {
    expect(() => createId("Bad Prefix")).toThrow(TypeError);
  });
});

describe("FundusError", () => {
  it("maps codes to HTTP status and serializes safely", () => {
    const error = new FundusError("forbidden", "Nope", { details: { permission: "audit:read" } });
    expect(isFundusError(error)).toBe(true);
    expect(error.status).toBe(403);
    expect(error.toJSON()).toEqual({
      code: "forbidden",
      message: "Nope",
      details: { permission: "audit:read" },
    });
  });
});

describe("loadConfig", () => {
  const schema = z.object({ PORT: z.coerce.number().int(), DATABASE_URL: z.string().url() });

  it("parses valid config", () => {
    expect(loadConfig(schema, { PORT: "3000", DATABASE_URL: "postgres://localhost/db" })).toEqual({
      PORT: 3000,
      DATABASE_URL: "postgres://localhost/db",
    });
  });

  it("reports every problem at once", () => {
    const error = catchError(() => loadConfig(schema, { PORT: "abc" }));
    expect(error).toBeInstanceOf(FundusError);
    expect(error).toMatchObject({ code: "invalid_config" });
    expect(String((error as FundusError).message)).toMatch(/PORT[\s\S]*DATABASE_URL/);
  });
});

describe("createLogger", () => {
  it("filters by level and carries child fields", () => {
    const entries: LogEntry[] = [];
    const logger = createLogger({ level: "info", sink: (entry) => entries.push(entry) });
    logger.debug("hidden");
    logger.child({ product: "fundus-audit" }).info("started", { port: 3000 });
    expect(entries).toHaveLength(1);
    expect(entries[0]).toMatchObject({ level: "info", msg: "started", product: "fundus-audit", port: 3000 });
  });
});

describe("createEvent", () => {
  it("builds a complete envelope", () => {
    const event = createEvent({
      type: "user.signed_in",
      source: "fundus-auth",
      tenantId: "acme",
      actor: { type: "user", id: "usr_1" },
      data: { method: "oidc" },
      occurredAt: new Date("2026-01-01T00:00:00Z"),
    });
    expect(idPrefix(event.id)).toBe("evt");
    expect(event.occurredAt).toBe("2026-01-01T00:00:00.000Z");
    expect(event.data).toEqual({ method: "oidc" });
  });

  it("keeps the marker of a pseudonymous actor", () => {
    const event = createEvent({
      type: "mcp_gateway.tool_called",
      source: "fundus-mcp-gateway",
      tenantId: "acme",
      actor: { type: "user", id: "psn_0a1b2c3d4e5f6g7h8j9k0m1n2p", pseudonymous: true },
      data: {},
    });
    expect(event.actor).toEqual({ type: "user", id: "psn_0a1b2c3d4e5f6g7h8j9k0m1n2p", pseudonymous: true });
  });
});
