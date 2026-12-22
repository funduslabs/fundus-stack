import { inspect } from "node:util";
import { HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createSecretClient, type ICreateSecretClientArgs } from "@fundusstack/platform-sdk";
import {
  credentials,
  type IEntry,
  onResolution,
  OTHER_TENANT,
  PLATFORM_URL,
  refused,
  TENANT,
} from "./support/platformStub.ts";

const DB = "secret://payments/DB_PASSWORD";
const API_KEY = "secret://payments/stripe/API_KEY";
const MINUTE = 60_000;

/** One result of the stub: what it adds to the entry it answers. */
type Result = Readonly<Record<string, unknown>>;

/** The values the stub holds, by reference or declared name; a missing one is not bound. */
let store: Map<string, Result>;
/** Every request: its entries. */
let requests: (readonly IEntry[])[];
/** When set, answers every request instead of the store. */
let outage: (() => Response | Promise<Response>) | undefined;

const server = setupServer();
beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterAll(() => server.close());

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-22T08:00:00.000Z") });
  store = new Map([[DB, { value: "old-value", version: "1" }]]);
  requests = [];
  outage = undefined;
  server.use(
    onResolution((entries) => {
      requests.push(entries);
      return outage?.() ?? HttpResponse.json({ meta: { secret: entries.map(resultOf) } });
    }),
  );
});

afterEach(() => {
  vi.useRealTimers();
  server.resetHandlers();
});

/** The stub's result for one entry. */
function resultOf(entry: IEntry): Result {
  return {
    ...entry,
    ...(store.get(entry.reference ?? entry.declaredName ?? "") ?? errorOf(403, "secret_not_bound")),
  };
}

/** A result that is an error. */
function errorOf(status: number, code: string): Result {
  return { error: { status: String(status), code, title: "Error", detail: `Refused: ${code}.` } };
}

/** A client of the service `notes`. */
function clientOf(settings: Partial<ICreateSecretClientArgs> = {}) {
  return createSecretClient({ platformUrl: PLATFORM_URL, credentials, ...settings });
}

/** Moves the clock. */
function advance(ms: number): void {
  vi.setSystemTime(Date.now() + ms);
}

/** What a caller gets: the value, or the code of the error. */
async function read(client: ReturnType<typeof clientOf>, reference = DB, tenantId = TENANT): Promise<string> {
  const secret = await client.resolve(reference, { tenantId });
  return secret.isOk ? secret.value.value : secret.error.code;
}

/** A promise a test resolves itself. */
function gate() {
  let open = (): void => undefined;
  const promise = new Promise<void>((resolve) => {
    open = resolve;
  });
  return { promise, resolve: () => open() };
}

/** An event about the secret `DB`. */
function eventOf(type: string, data: unknown = { reference: DB }, tenantId = TENANT) {
  return { type, tenantId, data };
}

describe("resolving", () => {
  it("gives the value with its version, by reference, by location and by declared name", async () => {
    store.set("SMTP_PASSWORD", { reference: API_KEY, value: "smtp", version: "4" });
    const client = clientOf();
    const byReference = await client.resolve(DB, { tenantId: TENANT });
    expect(byReference).toMatchObject({
      isOk: true,
      value: { reference: DB, value: "old-value", version: "1" },
    });
    const byLocation = await client.resolve(
      { folder: "/payments", name: "DB_PASSWORD" },
      { tenantId: TENANT },
    );
    expect(byLocation.isOk && byLocation.value.value).toBe("old-value");
    const declared = await client.resolveDeclared("SMTP_PASSWORD", { tenantId: TENANT });
    expect(declared).toMatchObject({
      isOk: true,
      value: { reference: API_KEY, value: "smtp", version: "4" },
    });
    expect(requests).toEqual([[{ reference: DB }], [{ declaredName: "SMTP_PASSWORD" }]]);
  });

  it("takes a secret of a source, which has no version", async () => {
    store.set(DB, { value: "from-source" });
    const secret = await clientOf().resolve(DB, { tenantId: TENANT });
    expect(secret.isOk && secret.value.value).toBe("from-source");
    expect(secret.isOk && "version" in secret.value).toBe(false);
  });

  it("asks for all secrets of one turn together, at most 100 in a request", async () => {
    const references = Array.from({ length: 130 }, (_, index) => `secret://many/KEY_${index}`);
    for (const reference of references)
      store.set(reference, { value: `value of ${reference}`, version: "1" });
    const client = clientOf();
    const values = await Promise.all(references.map((reference) => read(client, reference)));
    expect(values).toEqual(references.map((reference) => `value of ${reference}`));
    expect(requests.map((entries) => entries.length)).toEqual([100, 30]);
  });

  it("shares one request between everyone who asks for the same secret meanwhile", async () => {
    const client = clientOf();
    const first = read(client);
    await Promise.resolve();
    expect(await Promise.all([first, read(client), read(client)])).toEqual(Array(3).fill("old-value"));
    expect(requests).toHaveLength(1);
  });

  it("ends the wait of one caller without the others", async () => {
    const client = clientOf();
    const abort = new AbortController();
    const cancelled = client.resolve(DB, { tenantId: TENANT, signal: abort.signal });
    const other = client.resolve(DB, { tenantId: TENANT, signal: new AbortController().signal });
    abort.abort();
    expect(await cancelled).toMatchObject({ isOk: false, error: { code: "client_closed_request" } });
    expect(await other).toMatchObject({ isOk: true });
    const late = await client.resolve(DB, { tenantId: TENANT, signal: AbortSignal.abort() });
    expect(late).toMatchObject({ isOk: false, error: { status: 499 } });
  });

  it.each([
    "vault://payments/DB_PASSWORD",
    "secret://payments/db_password",
    "secret:///DB_PASSWORD",
    "secret://a//DB_PASSWORD",
    "secret://a/../DB_PASSWORD",
    "secret://./DB_PASSWORD",
    "secret://a b/DB_PASSWORD",
    "secret://a/DB_PASSWORD?x",
    `secret://${"a/".repeat(257)}DB_PASSWORD`,
    `secret://${"A".repeat(129)}`,
    "sk-live-value-in-the-wrong-field",
  ])("refuses %s before anything is sent and does not repeat it", async (reference) => {
    const refusal = await clientOf().resolve(reference, { tenantId: TENANT });
    expect(refusal).toMatchObject({ isOk: false, error: { code: "invalid_secret_reference", status: 400 } });
    expect(JSON.stringify(refusal)).not.toContain(reference);
    expect(requests).toEqual([]);
  });

  it("refuses a declared name no manifest can hold, and takes a secret at the top level", async () => {
    const client = clientOf();
    const refusal = await client.resolveDeclared("smtp", { tenantId: TENANT });
    expect(refusal).toMatchObject({ isOk: false, error: { code: "bad_request" } });
    store.set("secret://TOP", { value: "top" });
    expect(await read(client, "secret://TOP")).toBe("top");
    expect(await client.resolve({ folder: "/", name: "TOP" }, { tenantId: TENANT })).toMatchObject({
      isOk: true,
    });
    expect(requests).toHaveLength(1);
  });

  it("keeps tenants apart", async () => {
    server.use(
      onResolution((entries, principal) =>
        HttpResponse.json({ meta: { secret: entries.map((entry) => ({ ...entry, value: principal })) } }),
      ),
    );
    const client = clientOf();
    const values = await Promise.all([read(client), read(client, DB, OTHER_TENANT)]);
    expect(values).toEqual([`notes@${TENANT}`, `notes@${OTHER_TENANT}`]);
    client.handleEvent(eventOf("platform.secret.updated"));
    expect(await read(client, DB, OTHER_TENANT)).toBe(`notes@${OTHER_TENANT}`);
  });

  it.each([
    ["no result", []],
    ["the result of another entry", [{ reference: API_KEY, value: "x" }]],
    ["neither a value nor an error", [{ reference: DB }]],
    ["a value and an error", [{ reference: DB, value: "x", ...errorOf(403, "secret_not_bound") }]],
  ])("does not trust an answer with %s", async (_what, secret) => {
    outage = () => HttpResponse.json({ meta: { secret } });
    const answer = await clientOf().resolve(DB, { tenantId: TENANT });
    expect(answer).toMatchObject({ isOk: false, error: { code: "internal", status: 502 } });
  });
});

describe("the cache", () => {
  it("asks again after a minute", async () => {
    const client = clientOf();
    await read(client);
    store.set(DB, { value: "new-value", version: "2" });
    advance(MINUTE - 1);
    expect(await read(client)).toBe("old-value");
    advance(1);
    expect(await read(client)).toBe("new-value");
    expect(requests).toHaveLength(2);
  });

  it("never caches a failure", async () => {
    store.delete(DB);
    const client = clientOf();
    expect(await read(client)).toBe("secret_not_bound");
    store.set(DB, { value: "bound-now" });
    expect(await read(client)).toBe("bound-now");
  });

  it.each([
    ["a platform that fails", () => refused(500, "internal")],
    ["a platform that is out of service", () => refused(503, "platform_unavailable")],
    ["a platform that limits the rate", () => refused(429, "rate_limited")],
    ["a platform that cannot be reached", () => HttpResponse.error()],
    ["a proxy that answers a page", () => new HttpResponse("<html>", { status: 502 })],
    ["an answer outside the contract", () => HttpResponse.json({ data: null })],
  ])("uses the old value for 15 minutes with %s", async (_what, answer) => {
    const client = clientOf();
    await read(client);
    outage = answer;
    advance(MINUTE);
    expect(await read(client)).toBe("old-value");
    advance(14 * MINUTE - 1);
    expect(await read(client)).toBe("old-value");
    advance(1);
    expect(await read(client)).not.toBe("old-value");
    outage = undefined;
    store.delete(DB);
    expect(await read(client)).toBe("secret_not_bound");
  });

  it("uses the old value when only the source of the secret is out of service", async () => {
    const client = clientOf();
    await read(client);
    store.set(DB, errorOf(503, "secret_source_unavailable"));
    advance(MINUTE);
    expect(await read(client)).toBe("old-value");
  });

  it("asks at most every five seconds during an outage, or when the platform says", async () => {
    const client = clientOf();
    await read(client);
    outage = () => refused(503, "unavailable");
    advance(MINUTE);
    await read(client);
    advance(4_999);
    await read(client);
    expect(requests).toHaveLength(2);
    outage = () => refused(429, "rate_limited", { "retry-after": "20" });
    advance(1);
    await read(client);
    advance(19_999);
    await read(client);
    expect(requests).toHaveLength(3);
    outage = undefined;
    store.set(DB, { value: "new-value" });
    advance(1);
    expect(await read(client)).toBe("new-value");
  });

  it("counts a platform that does not answer in time as an outage", async () => {
    const client = clientOf({ timeoutMs: 30 });
    await read(client);
    outage = () => new Promise(() => undefined);
    advance(MINUTE);
    expect(await read(client)).toBe("old-value");
    expect(await read(client, API_KEY)).toBe("gateway_timeout");
  });

  it.each([
    [403, "secret_not_bound"],
    [403, "secret_forbidden"],
    [404, "secret_not_found"],
    [502, "secret_source_auth_failed"],
    [502, "secret_source_rejected"],
    [500, "secret_decryption_failed"],
    [410, "a_code_of_a_later_version"],
  ])("drops the value at once on the answer %i %s", async (status, code) => {
    const client = clientOf();
    await read(client);
    store.set(DB, errorOf(status, code));
    advance(MINUTE);
    expect(await read(client)).not.toBe("old-value");
    outage = () => refused(503, "unavailable");
    expect(await read(client)).toBe("unavailable");
  });

  it.each([
    [401, "unauthenticated"],
    [403, "forbidden"],
    [403, "tenant_suspended"],
    [503, "tenant_purging"],
  ])("drops the value when the platform refuses the service with %i %s", async (status, code) => {
    const client = clientOf();
    await read(client);
    outage = () => refused(status, code);
    advance(MINUTE);
    expect(await read(client)).toBe(code);
    outage = () => refused(503, "unavailable");
    expect(await read(client)).toBe("unavailable");
  });

  it("takes other times, and no old value with 0", async () => {
    const client = clientOf({ ttlMs: 1_000, staleIfErrorMs: 0 });
    await read(client);
    advance(999);
    expect(await read(client)).toBe("old-value");
    outage = () => refused(503, "unavailable");
    advance(1);
    expect(await read(client)).toBe("unavailable");
  });

  it("survives credentials that throw", async () => {
    const client = clientOf({
      credentials: {
        forTenant: () => {
          throw new Error("no credential");
        },
      },
    });
    expect(await read(client)).toBe("unavailable");
  });
});

describe("events", () => {
  it.each(["platform.secret.updated", "platform.secret.deleted", "platform.secret_binding.deleted"])(
    "%s drops the value of its secret only, also under a declared name",
    async (type) => {
      store.set(API_KEY, { value: "other" });
      store.set("DB", { reference: DB, value: "old-value" });
      const client = clientOf();
      await Promise.all([
        read(client),
        read(client, API_KEY),
        client.resolveDeclared("DB", { tenantId: TENANT }),
      ]);
      client.handleEvent(eventOf(type));
      outage = () => refused(503, "unavailable");
      expect(await read(client)).toBe("unavailable");
      expect(await client.resolveDeclared("DB", { tenantId: TENANT })).toMatchObject({ isOk: false });
      expect(await read(client, API_KEY)).toBe("other");
    },
  );

  it.each([
    ["platform.tenant.purge_due", {}],
    ["platform.product.disabled", { productId: "notes" }],
    ["platform.secret_source.updated", { secretSourceId: "1" }],
    ["platform.secret.updated", {}],
  ])("%s without a reference drops every value of the tenant", async (type, data) => {
    const client = clientOf();
    await Promise.all([read(client), read(client, DB, OTHER_TENANT)]);
    client.handleEvent(eventOf(type, data));
    outage = () => refused(503, "unavailable");
    expect(await read(client)).toBe("unavailable");
    expect(await read(client, DB, OTHER_TENANT)).toBe("old-value");
  });

  it("ignores every other event", async () => {
    const client = clientOf();
    await read(client);
    client.handleEvent(eventOf("platform.secret.revealed"));
    client.handleEvent(eventOf("platform.secret_binding.created"));
    client.handleEvent(eventOf("platform.secret.updated", { reference: DB }, OTHER_TENANT));
    await read(client);
    expect(requests).toHaveLength(1);
  });

  it.each([
    ["the secret", { reference: DB }],
    ["the whole tenant", {}],
  ])("does not cache an answer that an event about %s overtook", async (_what, data) => {
    const client = clientOf();
    const reached = gate();
    const held = gate();
    outage = async () => {
      reached.resolve();
      await held.promise;
      return HttpResponse.json({ meta: { secret: [{ reference: DB, value: "old-value" }] } });
    };
    const early = read(client);
    await reached.promise;
    client.handleEvent(eventOf("platform.secret.updated", data));
    outage = undefined;
    store.set(DB, { value: "new-value" });
    expect(await read(client)).toBe("new-value");
    held.resolve();
    await early;
    expect(await read(client)).toBe("new-value");
  });

  it("does not fall back to a value an event dropped while the platform was asked", async () => {
    const client = clientOf();
    await read(client);
    advance(MINUTE);
    outage = () => {
      client.handleEvent(eventOf("platform.tenant.purge_due", {}));
      return refused(503, "unavailable");
    };
    expect(await read(client)).toBe("unavailable");
  });
});

describe("secrecy", () => {
  it("shows a value in no serialised form of a secret or a result", async () => {
    const secret = await clientOf().resolve(DB, { tenantId: TENANT });
    if (!secret.isOk) throw new Error(secret.error.detail);
    expect(secret.value.value).toBe("old-value");
    const forms = [
      JSON.stringify(secret),
      inspect(secret, { depth: 9, showHidden: true }),
      JSON.stringify({ ...secret.value }),
      JSON.stringify(Object.entries(secret.value)),
      JSON.stringify(structuredClone(secret.value)),
    ];
    for (const form of forms) expect(form).not.toContain("old-value");
    expect(JSON.parse(JSON.stringify(secret.value))).toEqual({ reference: DB, version: "1" });
  });

  it("shows neither in an error nor in the client what the platform answered", async () => {
    const client = clientOf();
    await read(client);
    outage = () => new HttpResponse(`old-value {"meta":{"secret":[{"value":"old-value"`, { status: 200 });
    advance(20 * MINUTE);
    const answer = await client.resolve(DB, { tenantId: TENANT });
    expect(answer).toMatchObject({ isOk: false, error: { status: 502 } });
    expect(inspect([answer, client], { depth: 9, showHidden: true })).not.toContain("old-value");
  });
});
