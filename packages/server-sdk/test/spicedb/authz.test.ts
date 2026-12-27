import { delay, http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import {
  checkBulkPermissions,
  checkPermission,
  deleteRelationships,
  isSpiceDbInvalidArgument,
  lookupResources,
  lookupSubjects,
  readRelationships,
  readSchema,
  type ISpiceDbContext,
  spiceDbPermissionNameOf,
  writeRelationships,
  writeSchema,
} from "@fundusstack/server-sdk/spicedb";

const SPICEDB_URL = "http://spicedb.test:8443";
const context: ISpiceDbContext = { spiceDb: { url: SPICEDB_URL, presharedKey: "key" } };

/** A request the fake SpiceDB received. */
interface SentRequest {
  readonly url: string;
  readonly authorization: string | null;
  readonly body: unknown;
}

/** Answers the requests to the fake SpiceDB; a request it does not answer fails the test. */
const server = setupServer();
beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

/** Answers every request to SpiceDB with `body` and returns the requests it got. */
function answerWith(status: number, body: string): SentRequest[] {
  const sent: SentRequest[] = [];
  server.use(
    http.post(`${SPICEDB_URL}/*`, async ({ request }) => {
      sent.push({
        url: request.url,
        authorization: request.headers.get("authorization"),
        body: await request.json(),
      });
      return new HttpResponse(body, { status });
    }),
  );
  return sent;
}

/** The JSON lines of a streamed SpiceDB answer. */
function streamed(...lines: readonly unknown[]): string {
  return [...lines.map((line) => JSON.stringify(line)), ""].join("\n");
}

describe("checkPermission", () => {
  it("sends the check with the preshared key and reads the permissionship", async () => {
    const sent = answerWith(
      200,
      JSON.stringify({ checkedAt: { token: "zed1" }, permissionship: "PERMISSIONSHIP_HAS_PERMISSION" }),
    );
    const result = await checkPermission(context, {
      resource: { type: "tenant", id: "ten_1" },
      permission: "manage_users",
      subject: { type: "team", id: "tem_1", relation: "member" },
      consistency: { kind: "full" },
    });
    expect(result).toEqual({ isOk: true, value: { isAllowed: true, checkedAt: "zed1" } });
    expect(sent[0]?.url).toBe(`${SPICEDB_URL}/v1/permissions/check`);
    expect(sent[0]?.authorization).toBe("Bearer key");
    expect(sent[0]?.body).toEqual({
      consistency: { fullyConsistent: true },
      resource: { objectType: "tenant", objectId: "ten_1" },
      permission: "manage_users",
      subject: { object: { objectType: "team", objectId: "tem_1" }, optionalRelation: "member" },
    });
  });

  it("is not allowed without the permission", async () => {
    answerWith(
      200,
      JSON.stringify({ checkedAt: { token: "zed2" }, permissionship: "PERMISSIONSHIP_NO_PERMISSION" }),
    );
    const result = await checkPermission(context, {
      resource: { type: "tenant", id: "ten_1" },
      permission: "manage_users",
      subject: { type: "user", id: "usr_1" },
    });
    expect(result).toMatchObject({ isOk: true, value: { isAllowed: false } });
  });
});

describe("writeRelationships", () => {
  it("writes the updates and returns the ZedToken", async () => {
    const sent = answerWith(200, JSON.stringify({ writtenAt: { token: "zed3" } }));
    const token = await writeRelationships(context, {
      updates: [
        {
          operation: "touch",
          relationship: {
            resource: { type: "team", id: "tem_1" },
            relation: "member",
            subject: { type: "user", id: "usr_1" },
          },
        },
      ],
    });
    expect(token).toEqual({ isOk: true, value: "zed3" });
    expect(sent[0]?.body).toMatchObject({ updates: [{ operation: "OPERATION_TOUCH" }] });
  });

  it("sends the expiry of a relationship that has one", async () => {
    const sent = answerWith(200, JSON.stringify({ writtenAt: { token: "zed4" } }));
    await writeRelationships(context, {
      updates: [
        {
          operation: "touch",
          relationship: {
            resource: { type: "delegation", id: "del_1" },
            relation: "delegate",
            subject: { type: "service_account", id: "wiki" },
            expiresAt: "2027-01-01T00:00:00Z",
          },
        },
      ],
    });
    expect(sent[0]?.body).toMatchObject({
      updates: [{ relationship: { optionalExpiresAt: "2027-01-01T00:00:00Z" } }],
    });
  });
});

describe("lookupResources", () => {
  it("reads the streamed lines and skips conditional results", async () => {
    answerWith(
      200,
      [
        JSON.stringify({
          result: { resourceObjectId: "tem_1", permissionship: "LOOKUP_PERMISSIONSHIP_HAS_PERMISSION" },
        }),
        JSON.stringify({
          result: {
            resourceObjectId: "tem_2",
            permissionship: "LOOKUP_PERMISSIONSHIP_CONDITIONAL_PERMISSION",
          },
        }),
        "",
      ].join("\n"),
    );
    const ids = await lookupResources(context, {
      resourceType: "team",
      permission: "view",
      subject: { type: "user", id: "usr_1" },
    });
    expect(ids).toEqual({ isOk: true, value: ["tem_1"] });
  });

  it("reads a limit above 1000 along SpiceDB's cursor", async () => {
    const sent: unknown[] = [];
    server.use(
      http.post(`${SPICEDB_URL}/v1/permissions/resources`, async ({ request }) => {
        const body = (await request.json()) as { readonly optionalLimit: number };
        sent.push(body);
        const lines = Array.from({ length: body.optionalLimit }, (_, index) =>
          JSON.stringify({
            result: {
              resourceObjectId: `tem_${sent.length}_${index}`,
              permissionship: "LOOKUP_PERMISSIONSHIP_HAS_PERMISSION",
              afterResultCursor: { token: `cursor_${sent.length}` },
            },
          }),
        );
        return new HttpResponse(lines.join("\n"), { status: 200 });
      }),
    );
    const ids = await lookupResources(context, {
      resourceType: "team",
      permission: "view",
      subject: { type: "user", id: "usr_1" },
      limit: 1001,
    });
    expect(ids.isOk && ids.value.length).toBe(1001);
    expect(sent).toMatchObject([
      { optionalLimit: 1000 },
      { optionalLimit: 1, optionalCursor: { token: "cursor_1" } },
    ]);
  });

  it("asks SpiceDB for at most the limit, and for all without one", async () => {
    const sent = answerWith(200, "");
    const subject = { type: "user", id: "usr_1" } as const;
    await lookupResources(context, { resourceType: "team", permission: "view", subject, limit: 3 });
    await lookupResources(context, { resourceType: "team", permission: "view", subject });
    expect(sent[0]?.body).toMatchObject({ optionalLimit: 3 });
    expect(sent[1]?.body).not.toHaveProperty("optionalLimit");
  });
});

describe("isSpiceDbInvalidArgument", () => {
  it("recognises SpiceDB refusing the request", async () => {
    answerWith(400, "unknown definition");
    const result = await checkPermission(context, {
      resource: { type: "nothing", id: "1" },
      permission: "view",
      subject: { type: "user", id: "usr_1" },
    });
    expect(result).toMatchObject({ isOk: false, error: { spiceDbStatus: 400 } });
    expect(isSpiceDbInvalidArgument(result.isOk ? undefined : result.error)).toBe(true);
    expect(isSpiceDbInvalidArgument(new Error("network"))).toBe(false);
  });

  it("names what SpiceDB refused without the ids of its message", async () => {
    const relationship = "role:rol_1#notes_use@user:*";
    server.use(
      http.post(`${SPICEDB_URL}/v1/schema/write`, () =>
        HttpResponse.json(
          {
            code: 3,
            message: `cannot delete relation \`notes_use\`, as at least one relationship exists under it: ${relationship}`,
            details: [
              {
                reason: "ERROR_REASON_SCHEMA_TYPE_ERROR",
                metadata: {
                  operation: "delete_relation",
                  relation: "notes_use",
                  relationship,
                  resource_type: "role",
                },
              },
            ],
          },
          { status: 400 },
        ),
      ),
    );
    const result = await writeSchema(context, "definition role {}");
    expect(result).toMatchObject({
      isOk: false,
      error: { code: "ERROR_REASON_SCHEMA_TYPE_ERROR delete_relation role#notes_use" },
    });
  });

  it("tells SpiceDB being unreachable apart", async () => {
    server.use(http.post(`${SPICEDB_URL}/v1/permissions/check`, () => HttpResponse.error()));
    const result = await checkPermission(context, {
      resource: { type: "tenant", id: "ten_1" },
      permission: "view",
      subject: { type: "user", id: "usr_1" },
    });
    expect(result).toMatchObject({ isOk: false, error: { spiceDbStatus: undefined } });
    expect(isSpiceDbInvalidArgument(result.isOk ? undefined : result.error)).toBe(false);
  });
});

describe("checkBulkPermissions", () => {
  const check = {
    resource: { type: "tenant", id: "ten_1" },
    permission: "view",
    subject: { type: "user", id: "usr_1" },
  } as const;

  it("asks nothing for no checks", async () => {
    const sent = answerWith(500, "");
    await expect(checkBulkPermissions(context, { checks: [] })).resolves.toEqual({
      isOk: true,
      value: { allowed: [], checkedAt: "" },
    });
    expect(sent).toHaveLength(0);
  });

  it("answers the checks in their order", async () => {
    const sent = answerWith(
      200,
      JSON.stringify({
        checkedAt: { token: "zed4" },
        pairs: [
          { item: { permissionship: "PERMISSIONSHIP_HAS_PERMISSION" } },
          { item: { permissionship: "PERMISSIONSHIP_NO_PERMISSION" } },
        ],
      }),
    );
    const result = await checkBulkPermissions(context, {
      checks: [check, { ...check, permission: "edit" }],
      consistency: { kind: "atLeastAsFresh", zedToken: "zed3" },
    });
    expect(result).toEqual({ isOk: true, value: { allowed: [true, false], checkedAt: "zed4" } });
    expect(sent[0]?.url).toBe(`${SPICEDB_URL}/v1/permissions/checkbulk`);
    expect(sent[0]?.body).toMatchObject({
      consistency: { atLeastAsFresh: { token: "zed3" } },
      items: [{ permission: "view" }, { permission: "edit" }],
    });
  });

  it("fails as an invalid argument when SpiceDB refuses one check", async () => {
    answerWith(
      200,
      JSON.stringify({
        checkedAt: { token: "zed4" },
        pairs: [{ error: { code: 3, message: "unknown permission" } }],
      }),
    );
    const result = await checkBulkPermissions(context, { checks: [check] });
    expect(isSpiceDbInvalidArgument(result.isOk ? undefined : result.error)).toBe(true);
  });
});

describe("lookupSubjects", () => {
  it("returns the subjects, without wildcards and conditional ones", async () => {
    const sent = answerWith(
      200,
      streamed(
        { result: { subject: { subjectObjectId: "usr_1" } } },
        { result: { subject: { subjectObjectId: "*" } } },
        {
          result: {
            subject: {
              subjectObjectId: "usr_2",
              permissionship: "LOOKUP_PERMISSIONSHIP_CONDITIONAL_PERMISSION",
            },
          },
        },
      ),
    );
    const ids = await lookupSubjects(context, {
      resource: { type: "team", id: "tem_1" },
      permission: "view",
      subjectType: "user",
    });
    expect(ids).toEqual({ isOk: true, value: ["usr_1"] });
    expect(sent[0]?.body).toEqual({
      consistency: { minimizeLatency: true },
      resource: { objectType: "team", objectId: "tem_1" },
      permission: "view",
      subjectObjectType: "user",
    });
  });

  it("fails on an error line", async () => {
    answerWith(200, streamed({ error: { message: "boom" } }));
    await expect(
      lookupSubjects(context, {
        resource: { type: "team", id: "tem_1" },
        permission: "view",
        subjectType: "user",
      }),
    ).resolves.toMatchObject({
      isOk: false,
      error: { detail: "SpiceDB /v1/permissions/subjects failed: boom" },
    });
  });
});

describe("readRelationships", () => {
  it("sends the filter and reads the relationships", async () => {
    const sent = answerWith(
      200,
      streamed(
        {
          result: {
            relationship: {
              resource: { objectType: "team", objectId: "tem_1" },
              relation: "member",
              subject: { object: { objectType: "user", objectId: "usr_1" }, optionalRelation: "" },
              optionalExpiresAt: "2030-01-01T00:00:00Z",
            },
          },
        },
        {
          result: {
            relationship: {
              resource: { objectType: "team", objectId: "tem_1" },
              relation: "member",
              subject: { object: { objectType: "team", objectId: "tem_2" }, optionalRelation: "member" },
            },
          },
        },
      ),
    );
    const relationships = await readRelationships(context, {
      filter: {
        resourceType: "team",
        resourceId: "tem_1",
        relation: "member",
        subject: { type: "user", id: "usr_1", relation: "member" },
      },
      consistency: { kind: "full" },
    });
    expect(relationships.isOk && relationships.value).toEqual([
      {
        resource: { type: "team", id: "tem_1" },
        relation: "member",
        subject: { type: "user", id: "usr_1" },
        expiresAt: "2030-01-01T00:00:00Z",
      },
      {
        resource: { type: "team", id: "tem_1" },
        relation: "member",
        subject: { type: "team", id: "tem_2", relation: "member" },
      },
    ]);
    expect(sent[0]?.url).toBe(`${SPICEDB_URL}/v1/relationships/read`);
    expect(sent[0]?.body).toEqual({
      consistency: { fullyConsistent: true },
      relationshipFilter: {
        resourceType: "team",
        optionalResourceId: "tem_1",
        optionalRelation: "member",
        optionalSubjectFilter: {
          subjectType: "user",
          optionalSubjectId: "usr_1",
          optionalRelation: { relation: "member" },
        },
      },
    });
  });

  it("reads the resources whose id starts with a prefix", async () => {
    const sent = answerWith(200, streamed());
    await readRelationships(context, {
      filter: { resourceType: "customer_resource", resourceIdPrefix: "ten_1/x-invoices/" },
    });
    expect(sent[0]?.body).toEqual({
      consistency: { minimizeLatency: true },
      relationshipFilter: {
        resourceType: "customer_resource",
        optionalResourceIdPrefix: "ten_1/x-invoices/",
      },
    });
  });

  it("fails on an error line", async () => {
    answerWith(200, streamed({ error: { message: "boom" } }));
    await expect(readRelationships(context, { filter: {} })).resolves.toMatchObject({
      isOk: false,
      error: { detail: "SpiceDB /v1/relationships/read failed: boom" },
    });
  });
});

describe("deleteRelationships", () => {
  it("sends the filter and returns the ZedToken", async () => {
    const sent = answerWith(200, JSON.stringify({ deletedAt: { token: "zed5" } }));
    const token = await deleteRelationships(context, {
      filter: { resourceType: "team", resourceId: "tem_1", subject: { type: "user" } },
    });
    expect(token).toEqual({ isOk: true, value: "zed5" });
    expect(sent[0]?.url).toBe(`${SPICEDB_URL}/v1/relationships/delete`);
    expect(sent[0]?.body).toEqual({
      relationshipFilter: {
        resourceType: "team",
        optionalResourceId: "tem_1",
        optionalSubjectFilter: { subjectType: "user" },
      },
    });
  });

  it("deletes the resources whose id starts with a prefix", async () => {
    const sent = answerWith(200, JSON.stringify({ deletedAt: { token: "zed6" } }));
    await deleteRelationships(context, {
      filter: { resourceType: "customer_permission", resourceIdPrefix: "ten_1/x-invoices/" },
    });
    expect(sent[0]?.body).toEqual({
      relationshipFilter: {
        resourceType: "customer_permission",
        optionalResourceIdPrefix: "ten_1/x-invoices/",
      },
    });
  });
});

describe("readSchema and writeSchema", () => {
  it("writes the schema and reads it back", async () => {
    let stored = "";
    server.use(
      http.post(`${SPICEDB_URL}/v1/schema/write`, async ({ request }) => {
        stored = ((await request.json()) as { schema: string }).schema;
        return HttpResponse.json({ writtenAt: { token: "zed6" } });
      }),
      http.post(`${SPICEDB_URL}/v1/schema/read`, () => HttpResponse.json({ schemaText: stored })),
    );
    await expect(writeSchema(context, "definition user {}")).resolves.toEqual({
      isOk: true,
      value: undefined,
    });
    await expect(readSchema(context)).resolves.toEqual({ isOk: true, value: "definition user {}" });
  });

  it("passes the signal on, so a caller can give up", async () => {
    answerWith(200, JSON.stringify({ schemaText: "" }));
    const controller = new AbortController();
    controller.abort(new Error("gave up"));
    const result = await readSchema(context, controller.signal);
    expect(result).toMatchObject({ isOk: false, error: { spiceDbStatus: undefined } });
    expect(result.isOk ? undefined : result.error.cause).toEqual(new Error("gave up"));
  });
});

describe("spiceDbPermissionNameOf", () => {
  it("turns a permission id into a SpiceDB permission name", () => {
    expect(spiceDbPermissionNameOf("mcp-gateway.approve_servers")).toBe("mcp_gateway_approve_servers");
  });
});

describe("a SpiceDB that hangs", () => {
  it("fails a check after a few seconds instead of waiting for good", async () => {
    server.use(
      http.post(`${SPICEDB_URL}/*`, async () => {
        await delay("infinite");
        return new HttpResponse();
      }),
    );
    const startedAt = Date.now();
    const result = await checkPermission(context, {
      resource: { type: "tenant", id: "t1" },
      permission: "owner",
      subject: { type: "user", id: "u1" },
      consistency: { kind: "full" },
    });
    expect(result).toMatchObject({ isOk: false, error: { spiceDbStatus: undefined } });
    expect(Date.now() - startedAt).toBeLessThan(8_000);
  }, 12_000);
});
