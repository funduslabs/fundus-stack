import { describe, expect, it } from "vitest";
import { z } from "zod";
import {
  actorSchema,
  createId,
  createLogger,
  ERROR_CODES,
  err,
  eventEnvelopeSchema,
  FundusError,
  type IError,
  type IResult,
  idPrefix,
  isErrorCode,
  isFundusError,
  type LogEntry,
  loadConfig,
  memoize,
  ok,
} from "../src/index.ts";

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

describe("ok and err", () => {
  it("return the value or the failure", () => {
    const failure: IError = { code: "not_found", detail: "No such team." };
    const found: IResult<number, IError> = ok(1);
    const missing: IResult<number, IError> = err(failure);
    expect(found).toEqual({ isOk: true, value: 1 });
    expect(missing).toEqual({ isOk: false, error: failure });
  });
});

describe("ERROR_CODES", () => {
  it("answers every code with an error status and a title", () => {
    for (const [code, { status, title }] of Object.entries(ERROR_CODES)) {
      expect(code).toMatch(/^[a-z]+(_[a-z]+)*$/u);
      expect(status).toBeGreaterThanOrEqual(400);
      expect(status).toBeLessThan(600);
      expect(title).not.toBe("");
    }
    expect(ERROR_CODES.rate_limited.status).toBe(429);
  });

  it("recognises only registered codes", () => {
    expect(isErrorCode("last_owner")).toBe(true);
    expect(isErrorCode("made_up")).toBe(false);
    expect(isErrorCode("toString")).toBe(false);
  });

  it("does not compile an unknown code", () => {
    // @ts-expect-error -- not in the registry
    const failure: IError = { code: "made_up", detail: "Nope." };
    // @ts-expect-error -- not in the registry
    const thrown = new FundusError("made_up", "Nope.");
    expect(failure.code).toBe("made_up");
    expect(thrown.status).toBe(500);
  });
});

describe("memoize", () => {
  it("creates the value once, until it is reset", () => {
    let calls = 0;
    const useNumber = memoize(() => ++calls);
    expect([useNumber(), useNumber()]).toEqual([1, 1]);
    useNumber.reset();
    expect(useNumber()).toBe(2);
  });

  it("stores nothing when creating throws, and stores undefined", () => {
    let calls = 0;
    const useNothing = memoize(() => {
      if (++calls === 1) throw new Error("not yet");
      return undefined;
    });
    expect(() => useNothing()).toThrow("not yet");
    useNothing();
    useNothing();
    expect(calls).toBe(2);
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

describe("eventEnvelopeSchema", () => {
  const event = {
    id: "evt_1",
    type: "platform.user.deleted",
    tenantId: "ten_1",
    occurredAt: "2026-01-01T00:00:00.000Z",
    actor: { type: "service_account", id: "sac_1", act: { sub: "usr_1" } },
    data: { userId: "usr_2" },
  };

  it("takes an event with exactly the members of the envelope", () => {
    expect(eventEnvelopeSchema.parse(event)).toEqual(event);
  });

  it("refuses another member, a name in the actor and a type without a resource", () => {
    for (const other of [
      { ...event, source: "fundus-platform" },
      { ...event, actor: { type: "user", id: "usr_1", displayName: "Ada" } },
      { ...event, type: "user.deleted" },
    ]) {
      expect(eventEnvelopeSchema.safeParse(other).success).toBe(false);
    }
  });

  it("gives an id to every actor but the system", () => {
    expect(actorSchema.safeParse({ type: "system" }).success).toBe(true);
    expect(actorSchema.safeParse({ type: "system", id: "worker" }).success).toBe(false);
    expect(actorSchema.safeParse({ type: "user" }).success).toBe(false);
  });

  it("takes a pseudonym only as the id of a user without act", () => {
    const id = "psn_0a1b2c3d4e5f6g7h8j9k0m1n2p";
    expect(actorSchema.safeParse({ type: "user", id }).success).toBe(true);
    expect(actorSchema.safeParse({ type: "service_account", id }).success).toBe(false);
    expect(actorSchema.safeParse({ type: "user", id, act: { sub: "app_1" } }).success).toBe(false);
  });
});
