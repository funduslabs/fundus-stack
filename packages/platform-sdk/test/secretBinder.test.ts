import { err, ok } from "@fundusstack/platform-sdk/core";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import {
  createPlatformClient,
  createSecretBinder,
  type ICreateSecretBinderArgs,
  type ISaveSecretObjectArgs,
} from "@fundusstack/platform-sdk";
import { API, credentials, PLATFORM_URL, refused, TENANT, transportOf } from "./support/platformStub.ts";

const SERVER = "mcp_gateway/server:1";
const TOKEN = "secret://mcp/one/TOKEN";
const HEADER = "secret://mcp/one/HEADER";
const CLIENT_SECRET = "secret://mcp/shared/CLIENT_SECRET";
const OWN = `notes@${TENANT}`;

/** A binding the stub platform holds. */
interface IStoredBinding {
  readonly id: string;
  readonly consumer: string;
  readonly reference: string;
  readonly object: string | null;
  readonly createdAt: string;
}

let bindings: IStoredBinding[];
/** Every write, with the principal that asks. */
let writes: string[];
/** Secrets the user may not use. */
let forbidden: Set<string>;
/** Whether `DELETE` fails. */
let isDeleteBroken: boolean;
/** What the service stores: the references of each object. */
let stored: Map<string, readonly string[]>;
let nextId: number;

const server = setupServer();
beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterAll(() => server.close());
afterEach(() => server.resetHandlers());

beforeEach(() => {
  bindings = [];
  writes = [];
  forbidden = new Set();
  isDeleteBroken = false;
  stored = new Map();
  nextId = 0;
  server.use(
    http.get(`${API}/secret-bindings`, ({ request }) => list(new URL(request.url))),
    http.post(`${API}/secret-bindings`, async ({ request }) => {
      const { attributes, relationships } = ((await request.json()) as ICreateDocument).data;
      writes.push(`${principalOf(request)} binds ${attributes.reference}`);
      if (forbidden.has(attributes.reference)) return refused(403, "permission_missing");
      const consumer = relationships?.consumer.data.id ?? "notes";
      if (
        bindings.some((item) => item.object === attributes.object && item.reference === attributes.reference)
      )
        return refused(409, "secret_binding_exists");
      const binding = bind(attributes.reference, attributes.object ?? null, { consumer });
      return HttpResponse.json({ data: resourceOf(binding) }, { status: 201 });
    }),
    http.delete(`${API}/secret-bindings/:id`, ({ params, request }) => {
      const binding = bindings.find(({ id }) => id === params["id"]);
      if (isDeleteBroken) return refused(503, "unavailable");
      if (binding === undefined) return refused(404, "not_found");
      writes.push(`${principalOf(request)} ends ${binding.reference}`);
      bindings = bindings.filter((item) => item !== binding);
      return new HttpResponse(null, { status: 204 });
    }),
  );
});

/** The document of a new binding. */
interface ICreateDocument {
  readonly data: {
    readonly attributes: { readonly reference: string; readonly object?: string };
    readonly relationships?: { readonly consumer: { readonly data: { readonly id: string } } };
  };
}

/** Who sends a request. */
function principalOf(request: Request): string {
  return request.headers.get("authorization")?.replace("Bearer ", "") ?? "nobody";
}

/** Stores a binding on the platform. */
function bind(
  reference: string,
  object: string | null,
  settings: Partial<IStoredBinding> = {},
): IStoredBinding {
  nextId += 1;
  const id = `01900000-0000-7000-8000-${String(nextId).padStart(12, "0")}`;
  const createdAt = "2026-01-01T00:00:00.000Z";
  const binding: IStoredBinding = { id, consumer: "notes", reference, object, createdAt, ...settings };
  bindings.push(binding);
  return binding;
}

/** A binding as a resource. */
function resourceOf({ id, consumer, ...attributes }: IStoredBinding) {
  return {
    type: "secret-bindings",
    id,
    attributes: { ...attributes, declaredName: attributes.object === null ? "DECLARED" : null },
    relationships: { consumer: { data: { type: "service-accounts", id: consumer } } },
  };
}

/** `GET /secret-bindings`, two on a page. */
function list(url: URL): Response {
  const consumer = url.searchParams.get("filter[consumer]");
  const object = url.searchParams.get("filter[object]");
  const start = Number(url.searchParams.get("page[after]") ?? 0);
  const found = bindings.filter(
    (item) =>
      (consumer === null || item.consumer === consumer) && (object === null || item.object === object),
  );
  const next = start + 2 < found.length ? `${url.pathname}?page[after]=${start + 2}` : null;
  return HttpResponse.json({ data: found.slice(start, start + 2).map(resourceOf), links: { next } });
}

/** The references bound to an object. */
function boundTo(object: string): string[] {
  return bindings.filter((item) => item.object === object).map(({ reference }) => reference);
}

/** The binder of the service `notes`. */
function binderOf(settings: Partial<ICreateSecretBinderArgs> = {}) {
  return createSecretBinder({
    platformUrl: PLATFORM_URL,
    credentials,
    serviceAccountId: "notes",
    readReferences: async ({ object }) => ok(stored.get(object) ?? []),
    ...settings,
  });
}

/** Saves the MCP server with these references for alice. */
function save(
  references: readonly string[],
  settings: Partial<ISaveSecretObjectArgs<string, { readonly code: "conflict" }>> = {},
) {
  return binderOf().save<string, { readonly code: "conflict" }>({
    tenantId: TENANT,
    object: SERVER,
    references,
    user: transportOf("alice", TENANT),
    save: async () => {
      stored.set(SERVER, references);
      return ok("saved");
    },
    ...settings,
  });
}

const SAVED = { isOk: true, value: { value: "saved", settled: { isOk: true } } };

describe("saving an object", () => {
  it("binds every new secret for the user, once per secret, before it saves", async () => {
    let boundAtSave: string[] = [];
    const saved = await save([TOKEN, HEADER, TOKEN], {
      save: async () => {
        boundAtSave = boundTo(SERVER);
        stored.set(SERVER, [TOKEN, HEADER, TOKEN]);
        return ok("saved");
      },
    });
    expect(saved).toMatchObject(SAVED);
    expect(boundAtSave).toEqual([TOKEN, HEADER]);
    expect(writes).toEqual([`alice binds ${TOKEN}`, `alice binds ${HEADER}`]);
  });

  it("moves the binding of a field that names another secret, as the service itself", async () => {
    await save([TOKEN, HEADER]);
    writes = [];
    expect(await save([TOKEN, CLIENT_SECRET])).toMatchObject(SAVED);
    expect(boundTo(SERVER)).toEqual([TOKEN, CLIENT_SECRET]);
    expect(writes).toEqual([`alice binds ${CLIENT_SECRET}`, `${OWN} ends ${HEADER}`]);
  });

  it("keeps the binding of a secret that one field drops and another still names", async () => {
    await save([TOKEN, TOKEN, HEADER]);
    writes = [];
    expect(await save([TOKEN])).toMatchObject(SAVED);
    expect(writes).toEqual([`${OWN} ends ${HEADER}`]);
  });

  it("does not ask for `use` on a secret that stays", async () => {
    await save([TOKEN]);
    forbidden.add(TOKEN);
    expect(await save([TOKEN])).toMatchObject(SAVED);
  });

  it("ends all bindings of an object without references, and asks nothing for one that never had any", async () => {
    await save([TOKEN, HEADER, CLIENT_SECRET]);
    expect(await save([])).toMatchObject(SAVED);
    expect(boundTo(SERVER)).toEqual([]);
    const saved = await save([], { save: async () => ok("saved") });
    expect(saved).toMatchObject(SAVED);
  });

  it("counts a binding that exists as done", async () => {
    let lists = 0;
    // Another save of the object binds the secret between this one's list and its request.
    server.use(
      http.get(`${API}/secret-bindings`, ({ request }) => {
        lists += 1;
        const answer = list(new URL(request.url));
        if (lists === 1) bind(TOKEN, SERVER);
        return answer;
      }),
    );
    expect(await save([TOKEN])).toMatchObject(SAVED);
    expect(boundTo(SERVER)).toEqual([TOKEN]);
  });

  it("saves nothing when a secret cannot be bound, and ends what it bound", async () => {
    await save([HEADER]);
    forbidden.add(CLIENT_SECRET);
    let isSaved = false;
    const saved = await save([TOKEN, CLIENT_SECRET], {
      save: async () => {
        isSaved = true;
        return ok("saved");
      },
    });
    expect(saved).toMatchObject({ isOk: false, error: { code: "permission_missing", status: 403 } });
    expect(isSaved).toBe(false);
    expect(boundTo(SERVER)).toEqual([HEADER]);
  });

  it("refuses what is no reference before anything is sent", async () => {
    const saved = await save([TOKEN, "the-credential-itself"]);
    expect(saved).toMatchObject({ isOk: false, error: { code: "invalid_secret_reference" } });
    expect(writes).toEqual([]);
  });

  it("saves nothing when the bindings cannot be read", async () => {
    server.use(http.get(`${API}/secret-bindings`, () => refused(503, "unavailable")));
    expect(await save([TOKEN])).toMatchObject({ isOk: false, error: { code: "unavailable" } });
    expect(stored.size).toBe(0);
  });

  it("refuses a user of another tenant", async () => {
    const saved = await save([TOKEN], {
      user: transportOf("mallory", "01900000-0009-7413-8100-000000000000"),
    });
    expect(saved).toMatchObject({ isOk: false, error: { code: "forbidden" } });
    expect(bindings).toEqual([]);
  });
});

describe("a save that fails after the secrets were bound", () => {
  it("ends the new bindings, keeps the old ones and returns the error", async () => {
    await save([HEADER]);
    const saved = await save([TOKEN], { save: async () => err({ code: "conflict" }) });
    expect(saved).toEqual({ isOk: false, error: { code: "conflict" } });
    expect(boundTo(SERVER)).toEqual([HEADER]);
  });

  it("returns what the save throws as an error, and ends the new bindings", async () => {
    const cause = new Error("connection lost");
    const saved = await save([TOKEN], {
      save: async () => {
        throw cause;
      },
    });
    expect(saved).toMatchObject({ isOk: false, error: { code: "internal", cause } });
    expect(boundTo(SERVER)).toEqual([]);
  });

  it("keeps the bindings when the save was committed all the same", async () => {
    const saved = await save([TOKEN], {
      save: async () => {
        stored.set(SERVER, [TOKEN]);
        return err({ code: "conflict" });
      },
    });
    expect(saved.isOk).toBe(false);
    expect(boundTo(SERVER)).toEqual([TOKEN]);
  });

  it("leaves a binding too many when it cannot be ended, which settling ends later", async () => {
    const saved = await save([TOKEN], {
      save: async () => {
        isDeleteBroken = true;
        return err({ code: "conflict" });
      },
    });
    expect(saved).toEqual({ isOk: false, error: { code: "conflict" } });
    expect(boundTo(SERVER)).toEqual([TOKEN]);
    isDeleteBroken = false;
    expect(await binderOf().settle({ tenantId: TENANT, object: SERVER })).toEqual(ok(undefined));
    expect(boundTo(SERVER)).toEqual([]);
  });
});

describe("a binding that fails after the object was saved", () => {
  it("does not undo the save, says so, and can be settled again", async () => {
    await save([HEADER]);
    isDeleteBroken = true;
    const saved = await save([TOKEN]);
    expect(saved).toMatchObject({
      isOk: true,
      value: { value: "saved", settled: { isOk: false, error: { code: "unavailable" } } },
    });
    expect(boundTo(SERVER)).toEqual([HEADER, TOKEN]);
    isDeleteBroken = false;
    await binderOf().settle({ tenantId: TENANT, object: SERVER });
    expect(boundTo(SERVER)).toEqual([TOKEN]);
  });

  it("binds again what another save that failed took away meanwhile", async () => {
    const saved = await save([TOKEN], {
      save: async () => {
        stored.set(SERVER, [TOKEN]);
        bindings = [];
        return ok("saved");
      },
    });
    expect(saved).toMatchObject(SAVED);
    expect(boundTo(SERVER)).toEqual([TOKEN]);
  });

  it("reports references the service cannot read, and ends nothing", async () => {
    await save([HEADER]);
    const binder = binderOf({ readReferences: async () => err("database down") });
    const settled = await binder.settle({ tenantId: TENANT, object: SERVER });
    expect(settled).toMatchObject({ isOk: false, error: { code: "internal", cause: "database down" } });
    expect(boundTo(SERVER)).toEqual([HEADER]);
  });
});

describe("settling", () => {
  it("ends every binding of a deleted object, over several pages, and nobody else's", async () => {
    await save([TOKEN, HEADER, CLIENT_SECRET]);
    bind(TOKEN, "mcp_gateway/server:2");
    bind(TOKEN, SERVER, { consumer: "wiki" });
    stored.delete(SERVER);
    expect(await binderOf().settle({ tenantId: TENANT, object: SERVER })).toEqual(ok(undefined));
    expect(bindings.map(({ object, consumer }) => [object, consumer])).toEqual([
      ["mcp_gateway/server:2", "notes"],
      [SERVER, "wiki"],
    ]);
    expect(await binderOf().settle({ tenantId: TENANT, object: SERVER })).toEqual(ok(undefined));
  });

  it("sweeps what a crash left behind, but no young and no declared binding", async () => {
    stored.set(SERVER, [TOKEN]);
    bind(TOKEN, SERVER);
    bind(HEADER, SERVER);
    bind(HEADER, "mcp_gateway/server:crashed");
    bind(HEADER, "mcp_gateway/server:saving", { createdAt: new Date().toISOString() });
    bind(HEADER, null);
    expect(await binderOf().settleAll({ tenantId: TENANT })).toEqual(ok(undefined));
    expect(bindings.map(({ object, reference }) => [object, reference])).toEqual([
      [SERVER, TOKEN],
      ["mcp_gateway/server:saving", HEADER],
      [null, HEADER],
    ]);
    await binderOf().settleAll({ tenantId: TENANT, minAgeMs: -1_000 });
    expect(bindings).toHaveLength(2);
  });

  it("goes on after an object it cannot settle, and returns that failure", async () => {
    bind(HEADER, "mcp_gateway/server:broken");
    bind(HEADER, SERVER);
    const binder = binderOf({
      readReferences: async ({ object }) => (object === SERVER ? ok([]) : err("unreadable")),
    });
    expect(await binder.settleAll({ tenantId: TENANT })).toMatchObject({
      isOk: false,
      error: { cause: "unreadable" },
    });
    expect(boundTo(SERVER)).toEqual([]);
  });
});

describe("the resource secretBindings", () => {
  it("lists, creates for a named service and deletes", async () => {
    const { secretBindings } = createPlatformClient({
      platformUrl: PLATFORM_URL,
      transport: transportOf("admin", TENANT),
    });
    const created = await secretBindings.create({
      reference: TOKEN,
      declaredName: "TOKEN",
      consumer: "wiki",
    });
    expect(created).toMatchObject({ isOk: true, value: { reference: TOKEN, object: null } });
    expect(bindings).toMatchObject([{ consumer: "wiki" }]);
    const page = await secretBindings.page({ filter: { consumer: ["wiki"] } });
    expect(page.isOk && page.value.items).toMatchObject([{ reference: TOKEN, declaredName: "DECLARED" }]);
    expect(await secretBindings.delete("../secrets")).toMatchObject({ error: { code: "bad_request" } });
    expect(await secretBindings.delete(bindings[0]?.id ?? "")).toEqual(ok(undefined));
    expect(bindings).toEqual([]);
  });
});
