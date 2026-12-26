import { err, type IEventEnvelope, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import {
  createServiceCredentials,
  type IHandleDeletionEventArgs,
  handleDeletionEvent,
} from "@fundusstack/platform-sdk";

/** The address of the stub platform. */
const PLATFORM_URL = "http://127.0.0.1:8420";
const TOKEN = `${PLATFORM_URL}/api/platform/v1/auth/oauth/token`;
const CONFIRMATIONS = `${PLATFORM_URL}/api/platform/v1/deletion-confirmations`;
const PENDING = `${CONFIRMATIONS}/platform.product.purge_due`;
const TENANT = "01900000-0001-7413-8100-000000000000";

/** Every call of the platform and of the deletion, in order. */
let calls: string[] = [];

const server = setupServer();
beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterAll(() => server.close());
afterEach(() => {
  server.resetHandlers();
  calls = [];
});

/** A JSON:API error answer. */
function refused(status: number, code: string) {
  return HttpResponse.json({ errors: [{ status: String(status), code }] }, { status });
}

/** The confirmation resource of the caller, confirmed or waited for. */
function confirmation(confirmedAt: string | null) {
  return {
    data: {
      type: "deletion-confirmations",
      id: "01900000-0002-7413-8100-000000000000",
      attributes: { service: "notes", eventType: "platform.product.purge_due", confirmedAt },
    },
  };
}

/** The token endpoint issues a JWT of the tenant. */
function issueCredential() {
  const claims = Buffer.from(JSON.stringify({ iss: `${PLATFORM_URL}/`, tenantId: TENANT })).toString(
    "base64url",
  );
  return http.post(TOKEN, () =>
    HttpResponse.json({ access_token: `e30.${claims}.`, token_type: "Bearer", expires_in: 60 }),
  );
}

/** Answers the confirmation and records it with its event type. */
function confirm(answer: () => Response) {
  return http.post(CONFIRMATIONS, async ({ request }) => {
    const document = (await request.json()) as { data: { attributes: { eventType: string } } };
    calls.push(`confirm ${document.data.attributes.eventType}`);
    return answer();
  });
}

/** Answers whether a product deletion is pending, and records the question. */
function pending(answer: () => Response) {
  return http.get(PENDING, () => {
    calls.push("pending");
    return answer();
  });
}

const accept = () => HttpResponse.json(confirmation("2026-01-31T00:00:00.000Z"), { status: 201 });
const waiting = () => HttpResponse.json(confirmation(null));

/** Handles an event as the service `notes`, whose deletion answers `deleted`. */
function handle(
  type: string,
  data: Record<string, unknown>,
  deleteData: IHandleDeletionEventArgs["deleteData"] = async () => ok(undefined),
) {
  const event: IEventEnvelope = {
    id: "01900000-0003-7413-8100-000000000000",
    type,
    tenantId: TENANT,
    occurredAt: "2026-01-31T00:00:00.000Z",
    actor: { type: "system" },
    data,
  };
  return handleDeletionEvent({
    event,
    platformUrl: PLATFORM_URL,
    serviceSlug: "notes",
    credentials: createServiceCredentials({
      platformUrl: PLATFORM_URL,
      serviceSlug: "notes",
      authentication: { clientSecret: "secret" },
    }),
    deleteData: async (tenantId): Promise<IResult<unknown, unknown>> => {
      calls.push(`delete ${tenantId}`);
      return deleteData(tenantId);
    },
  });
}

const tenantPurge = (deleteData?: IHandleDeletionEventArgs["deleteData"]) =>
  handle("platform.tenant.purge_due", { tenantId: TENANT }, deleteData);
const productPurge = (productId = "notes", deleteData?: IHandleDeletionEventArgs["deleteData"]) =>
  handle("platform.product.purge_due", { tenantId: TENANT, productId }, deleteData);

describe("handleDeletionEvent", () => {
  it("deletes the data of a tenant before it confirms", async () => {
    server.use(issueCredential(), confirm(accept));
    expect(await tenantPurge()).toEqual(ok("confirmed"));
    expect(calls).toEqual([`delete ${TENANT}`, "confirm platform.tenant.purge_due"]);
  });

  it("asks whether a product deletion is pending, deletes and confirms", async () => {
    server.use(issueCredential(), pending(waiting), confirm(accept));
    expect(await productPurge()).toEqual(ok("confirmed"));
    expect(calls).toEqual(["pending", `delete ${TENANT}`, "confirm platform.product.purge_due"]);
  });

  it("ignores other events and the deletion of another product", async () => {
    server.use(issueCredential());
    expect(await handle("platform.user.deleted", {})).toEqual(ok("ignored"));
    expect(await productPurge("wiki")).toEqual(ok("ignored"));
    expect(await handle("platform.product.purge_due", {})).toEqual(ok("ignored"));
    expect(calls).toEqual([]);
  });

  it("deletes no product data when no deletion runs", async () => {
    server.use(
      issueCredential(),
      pending(() => refused(404, "not_found")),
    );
    expect(await productPurge()).toEqual(ok("notPending"));
    expect(calls).toEqual(["pending"]);
  });

  it("deletes no product data when the platform issues no token", async () => {
    server.use(http.post(TOKEN, () => HttpResponse.json({ error: "invalid_target" }, { status: 400 })));
    expect(await productPurge()).toEqual(ok("notPending"));
    expect(calls).toEqual([]);
  });

  it("deletes no product data that it confirmed before", async () => {
    server.use(
      issueCredential(),
      pending(() => HttpResponse.json(confirmation("2026-01-31T00:00:00Z"))),
    );
    expect(await productPurge()).toEqual(ok("alreadyDone"));
    expect(calls).toEqual(["pending"]);
  });

  it("deletes no product data when it cannot tell whether a deletion is pending", async () => {
    server.use(
      issueCredential(),
      pending(() => refused(503, "unavailable")),
    );
    expect((await productPurge()).isOk).toBe(false);
    server.use(pending(() => HttpResponse.json({ data: { type: "deletion-confirmations", id: "1" } })));
    expect((await productPurge()).isOk).toBe(false);
    server.use(pending(() => HttpResponse.json({ ...confirmation(null), data: { type: "x", id: "1" } })));
    expect((await productPurge()).isOk).toBe(false);
    expect(calls).not.toContain(`delete ${TENANT}`);
  });

  it.each([
    ["answers an error", async () => err("disk full")],
    [
      "throws",
      async (): Promise<IResult<unknown, unknown>> => {
        throw new Error("disk full");
      },
    ],
  ])("confirms nothing when the deletion %s", async (_case, deleteData) => {
    server.use(issueCredential(), pending(waiting), confirm(accept));
    expect((await tenantPurge(deleteData)).isOk).toBe(false);
    expect((await productPurge("notes", deleteData)).isOk).toBe(false);
    expect(calls.filter((call) => call.startsWith("confirm"))).toEqual([]);
  });

  it("takes a tenant the platform removed as done", async () => {
    server.use(
      issueCredential(),
      confirm(() => refused(404, "not_found")),
    );
    expect(await tenantPurge()).toEqual(ok("alreadyDone"));
    server.use(http.post(TOKEN, () => HttpResponse.json({ error: "invalid_target" }, { status: 400 })));
    expect(await tenantPurge()).toEqual(ok("alreadyDone"));
    expect(calls.filter((call) => call.startsWith("delete"))).toHaveLength(2);
  });

  it("takes a product deletion the platform finished in between as done", async () => {
    server.use(
      issueCredential(),
      pending(waiting),
      confirm(() => refused(409, "conflict")),
    );
    expect(await productPurge()).toEqual(ok("alreadyDone"));
  });

  it("returns a failed confirmation", async () => {
    server.use(
      issueCredential(),
      pending(waiting),
      confirm(() => refused(503, "unavailable")),
    );
    expect((await productPurge()).isOk).toBe(false);
    expect((await tenantPurge()).isOk).toBe(false);
    server.use(confirm(() => refused(409, "conflict")));
    expect((await tenantPurge()).isOk).toBe(false);
  });
});
