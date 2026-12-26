import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import {
  actorSchema,
  attempt,
  attemptSync,
  createLogger,
  createUuidV7,
  ERROR_CODES,
  err,
  eventEnvelopeSchema,
  FundusError,
  type IError,
  type IResult,
  isErrorCode,
  isFundusError,
  isUuid,
  type ILogEntry,
  loadConfig,
  memoize,
  ok,
} from "@fundusstack/platform-sdk/core";

describe("createUuidV7", () => {
  it("creates UUIDv7 that sort by creation time", () => {
    const earlier = createUuidV7(1_700_000_000_000);
    const later = createUuidV7(1_700_000_000_001);
    expect(earlier).toMatch(/^018bcfe5-6800-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    expect(isUuid(earlier)).toBe(true);
    expect(earlier < later).toBe(true);
  });

  it("clamps a time that does not fit", () => {
    expect(createUuidV7(-1)).toMatch(/^00000000-0000-7/);
    expect(createUuidV7(Number.NaN)).toMatch(/^00000000-0000-7/);
    expect(createUuidV7(2 ** 50)).toMatch(/^ffffffff-ffff-7/);
    expect(createUuidV7(1_700_000_000_000.5).slice(0, 13)).toBe(createUuidV7(1_700_000_000_000).slice(0, 13));
  });

  it("tells other texts apart", () => {
    expect(isUuid("usr_01jh5x")).toBe(false);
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
      isOk: true,
      value: { PORT: 3000, DATABASE_URL: "postgres://localhost/db" },
    });
  });

  it("reports every problem at once", () => {
    const result = loadConfig(schema, { PORT: "abc" });
    expect(result).toMatchObject({ isOk: false, error: { code: "invalid_config" } });
    expect(result.isOk ? "" : result.error.detail).toMatch(/PORT[\s\S]*DATABASE_URL/);
  });
});

describe("attempt and attemptSync", () => {
  it("return the value of the work or what it threw", async () => {
    const failure = new Error("boom");
    await expect(attempt(async () => 1)).resolves.toEqual({ isOk: true, value: 1 });
    await expect(attempt(() => Promise.reject(failure))).resolves.toEqual({ isOk: false, error: failure });
    expect(attemptSync(() => JSON.parse("2"))).toEqual({ isOk: true, value: 2 });
    expect(attemptSync(() => JSON.parse("{"))).toMatchObject({ isOk: false, error: expect.any(SyntaxError) });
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
  const service = { name: "service-demo", version: "1.2.3" };

  it("filters by level and carries the service and child fields", () => {
    const entries: ILogEntry[] = [];
    const logger = createLogger({ service, level: "info", sink: (entry) => entries.push(entry) });
    logger.debug("hidden");
    logger.child({ product: "fundus-audit" }).info("started", { port: 3000, "service.name": "other" });
    expect(entries).toHaveLength(1);
    expect(entries[0]).toEqual({
      level: "info",
      msg: "started",
      time: expect.stringMatching(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/u),
      "service.name": "service-demo",
      "service.version": "1.2.3",
      product: "fundus-audit",
      port: 3000,
    });
  });

  it("writes every level as one JSON line on stdout", () => {
    const stdout = vi.spyOn(process.stdout, "write").mockImplementation(() => true);
    const stderr = vi.spyOn(process.stderr, "write").mockImplementation(() => true);
    const logger = createLogger({ service, level: "debug" });
    logger.debug("one");
    logger.info("two");
    logger.warn("three");
    logger.error("four", { error: new Error("lost\nconnection") });
    const lines = stdout.mock.calls.map(([line]) => String(line));
    expect(stderr).not.toHaveBeenCalled();
    vi.restoreAllMocks();
    expect(lines.every((line) => line.indexOf("\n") === line.length - 1)).toBe(true);
    expect(lines.map((line) => (JSON.parse(line) as ILogEntry).level)).toEqual([
      "debug",
      "info",
      "warn",
      "error",
    ]);
  });

  it("writes of an error only its name, code and stack trace, also of its causes", () => {
    const entries: ILogEntry[] = [];
    const logger = createLogger({ service, sink: (entry) => entries.push(entry) });
    const cause = new TypeError("password hunter2\n    at hunter2 (secret.ts:1:1)\nfor hunter2@example.com");
    const error = Object.assign(new Error("550 hunter2@example.com refused", { cause }), {
      code: "EENVELOPE",
      response: "550 hunter2@example.com",
      rejected: ["hunter2@example.com"],
    });
    logger.error("mail failed", { error });
    logger.error("mail failed", { error: "hunter2", other: error });
    logger.child({ error }).error("mail failed");
    expect(JSON.stringify(entries)).not.toContain("hunter2");
    expect(entries[0]?.["error"]).toEqual({
      name: "Error",
      code: "EENVELOPE",
      stack: expect.stringMatching(/^ {4}at .*core\.test\.ts/u),
      cause: { name: "TypeError", stack: expect.stringMatching(/^ {4}at /u) },
    });
    expect(entries[1]?.["error"]).toEqual({ name: "string" });
    expect(entries[1]?.["other"]).toEqual(entries[0]?.["error"]);
    expect(entries[2]?.["error"]).toEqual(entries[0]?.["error"]);
  });

  it("writes of a failed result's error only its code, and of its cause what it writes of an error", () => {
    const entries: ILogEntry[] = [];
    const logger = createLogger({ service, sink: (entry) => entries.push(entry) });
    const cause = new TypeError("no route to hunter2.example.com");
    logger.warn("failed", { error: { code: "unavailable", detail: "hunter2 refused", cause } });
    logger.warn("failed", { error: { detail: "hunter2" } });
    expect(JSON.stringify(entries)).not.toContain("hunter2");
    expect(entries[0]?.["error"]).toEqual({
      name: "object",
      code: "unavailable",
      cause: { name: "TypeError", stack: expect.stringMatching(/^ {4}at /u) },
    });
    expect(entries[1]?.["error"]).toEqual({ name: "object" });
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
    const traced = { ...event, traceparent: "00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01" };
    expect(eventEnvelopeSchema.parse(traced)).toEqual(traced);
  });

  it("refuses another member, a name in the actor, a type without a resource and a broken traceparent", () => {
    for (const other of [
      { ...event, source: "fundus-platform" },
      { ...event, actor: { type: "user", id: "usr_1", displayName: "Ada" } },
      { ...event, type: "user.deleted" },
      { ...event, traceparent: "00-4bf92f3577b34da6a3ce929d0e0e4736" },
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
