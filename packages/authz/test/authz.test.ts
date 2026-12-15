import { afterEach, describe, expect, it, vi } from "vitest";
import {
  checkPermission,
  isSpiceDbInvalidArgument,
  lookupResources,
  type SpiceDbContext,
  writeRelationships,
} from "@fundusstack/authz";

const context: SpiceDbContext = { spiceDb: { url: "http://spicedb.test:8443", presharedKey: "key" } };

/** The `fetch` stand-in of a test. */
type FetchMock = ReturnType<typeof vi.fn<(url: URL, init: RequestInit) => Promise<Response>>>;

/** Replaces `fetch` with one answer and returns the recorded calls. */
function answerWith(status: number, body: string): FetchMock {
  const fetchMock = vi.fn<(url: URL, init: RequestInit) => Promise<Response>>(
    async () => new Response(body, { status }),
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

/** The JSON body of the n-th recorded call. */
function sentBody(fetchMock: FetchMock, index = 0): unknown {
  const body = fetchMock.mock.calls[index]?.[1].body;
  return typeof body === "string" ? JSON.parse(body) : undefined;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("checkPermission", () => {
  it("sends the check with the preshared key and reads the permissionship", async () => {
    const fetchMock = answerWith(
      200,
      JSON.stringify({ checkedAt: { token: "zed1" }, permissionship: "PERMISSIONSHIP_HAS_PERMISSION" }),
    );
    const result = await checkPermission(context, {
      resource: { type: "tenant", id: "ten_1" },
      permission: "manage_users",
      subject: { type: "team", id: "tem_1", relation: "member" },
      consistency: { kind: "full" },
    });
    expect(result).toEqual({ allowed: true, checkedAt: "zed1" });
    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(init).toBeDefined();
    expect(String(url)).toBe("http://spicedb.test:8443/v1/permissions/check");
    expect(new Headers(init?.headers).get("authorization")).toBe("Bearer key");
    expect(sentBody(fetchMock)).toEqual({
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
    expect(result.allowed).toBe(false);
  });
});

describe("writeRelationships", () => {
  it("writes the updates and returns the ZedToken", async () => {
    const fetchMock = answerWith(200, JSON.stringify({ writtenAt: { token: "zed3" } }));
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
    expect(token).toBe("zed3");
    expect(sentBody(fetchMock)).toMatchObject({ updates: [{ operation: "OPERATION_TOUCH" }] });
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
    expect(ids).toEqual(["tem_1"]);
  });
});

describe("isSpiceDbInvalidArgument", () => {
  it("recognises SpiceDB refusing the request", async () => {
    answerWith(400, "unknown definition");
    const error = await checkPermission(context, {
      resource: { type: "nothing", id: "1" },
      permission: "view",
      subject: { type: "user", id: "usr_1" },
    }).catch((caught: unknown) => caught);
    expect(isSpiceDbInvalidArgument(error)).toBe(true);
    expect(isSpiceDbInvalidArgument(new Error("network"))).toBe(false);
  });
});
