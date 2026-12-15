import { FundusError } from "@fundusstack/core";
import { describe, expect, it } from "vitest";
import {
  createJsonApiClient,
  filterQuery,
  jsonApiAccept,
  type JsonApiAnswer,
  listQuery,
  moduleFetch,
  readRetryAfter,
  type ResourcePage,
  signalOption,
} from "@fundusstack/api-client";

const gateway = createJsonApiClient({ service: "gateway" });

/** An `openapi-fetch` answer: `data` on success, `error` otherwise. */
function answer(status: number, body: unknown, headers: Record<string, string> = {}): JsonApiAnswer {
  const response = new Response(null, { status, headers });
  return status < 400 ? { data: body, response } : { error: body, response };
}

/** The error a promise rejects with. */
async function rejection(promise: Promise<unknown>): Promise<FundusError> {
  const error: unknown = await promise.then(
    () => undefined,
    (reason: unknown) => reason,
  );
  expect(error).toBeInstanceOf(FundusError);
  return error as FundusError;
}

describe("createJsonApiClient", () => {
  it("refuses a client without a service name", () => {
    expect(() => createJsonApiClient({ service: " " })).toThrow(FundusError);
  });

  it("maps a JSON:API error document with every error and Retry-After", () => {
    const error = gateway.toError(new Response(null, { status: 429, headers: { "retry-after": "30" } }), {
      errors: [
        { code: "rate_limited", title: "Too many", detail: "Slow down.", source: { header: "x" } },
        { code: "other", meta: {} },
      ],
    });
    expect(error).toMatchObject({
      code: "rate_limited",
      message: "Slow down.",
      status: 429,
      details: {
        errors: [{ code: "rate_limited", detail: "Slow down.", source: { header: "x" } }, { code: "other" }],
        retryAfter: 30,
      },
    });
  });

  it("maps an answer without an error document by its status and names the service", () => {
    const error = gateway.toError(new Response(null, { status: 403 }), "<html>");
    expect(error).toMatchObject({ code: "forbidden", status: 403, details: { errors: [] } });
    expect(error.message).toMatch(/^The gateway answered 403/u);
    expect(gateway.toError(new Response(null, { status: 418 }), undefined).code).toBe("internal");
  });

  it("turns a body that is not JSON into internal 502", async () => {
    const error = await rejection(gateway.answerOf(Promise.reject(new SyntaxError("Unexpected <"))));
    expect(error).toMatchObject({ code: "internal", status: 502 });
    expect(error.message).toBe("The gateway answered with a body that is not JSON.");
    await expect(gateway.answerOf(Promise.reject(new TypeError("x")))).rejects.toBeInstanceOf(TypeError);
  });

  it("reads one resource as its attributes and id", async () => {
    const reading = { operation: "GET /v1/me", type: "callers" };
    await expect(
      gateway.readResource(
        async () => answer(200, { data: { type: "callers", id: "usr_1", attributes: { name: "A" } } }),
        reading,
      ),
    ).resolves.toEqual({ id: "usr_1", name: "A" });
    const wrongType = await rejection(
      gateway.readResource(
        async () => answer(200, { data: { type: "users", id: "usr_1", attributes: {} } }),
        reading,
      ),
    );
    expect(wrongType).toMatchObject({ code: "internal", status: 502 });
    expect(wrongType.message).toBe("The gateway answered GET /v1/me with an unexpected body.");
    await expect(
      rejection(gateway.readResource(async () => answer(200, {}), reading)),
    ).resolves.toMatchObject({
      code: "internal",
    });
    await expect(
      rejection(gateway.readResource(async () => answer(404, { errors: [{ code: "not_found" }] }), reading)),
    ).resolves.toMatchObject({ code: "not_found", status: 404 });
  });

  it("reads a document with the item reader of the SDK", async () => {
    await expect(
      gateway.readDocument(
        async () => answer(200, { data: { x: 1 } }),
        "GET /v1/x",
        (value) => value,
      ),
    ).resolves.toEqual({ x: 1 });
  });

  it("reads a page with the cursor of links.next", async () => {
    const page = await gateway.readResourcePage(
      async () => answer(200, { data: [{ id: "a" }], links: { next: "/v1/things?page%5Bafter%5D=c1" } }),
      "GET /v1/things",
      (value) => (value as { id: string }).id,
    );
    expect(page).toEqual({ items: ["a"], after: "c1" });
    const last = await gateway.readResourcePage(
      async () => answer(200, { data: [], links: { next: null } }),
      "GET /v1/things",
      (value) => value,
    );
    expect(last).toEqual({ items: [], after: undefined });
    for (const body of [
      { data: {} },
      { data: [], links: [] },
      { data: [], links: { next: 1 } },
      { data: [], links: { next: "/v1/things" } },
      { data: [], links: { next: "/v1/things?page[after]=a&page[after]=b" } },
    ]) {
      await expect(
        rejection(
          gateway.readResourcePage(
            async () => answer(200, body),
            "GET /v1/things",
            (value) => value,
          ),
        ),
      ).resolves.toMatchObject({ code: "internal", status: 502 });
    }
  });

  it("iterates every page and refuses a repeated cursor", async () => {
    const pages: Record<string, ResourcePage<number>> = {
      first: { items: [1, 2], after: "c1" },
      c1: { items: [3], after: undefined },
    };
    const items: number[] = [];
    for await (const item of gateway.readPages(async (after) => pages[after ?? "first"]!)) items.push(item);
    expect(items).toEqual([1, 2, 3]);

    const looping = async () => {
      for await (const _ of gateway.readPages(async () => ({ items: [1], after: "same" }))) {
        // drain
      }
    };
    const error = await rejection(looping());
    expect(error.message).toBe("The gateway repeated the cursor same.");
  });

  it("builds list and page on the read of one page", async () => {
    const calls: [unknown, string | undefined, AbortSignal | undefined][] = [];
    const operations = gateway.listOperations<{ readonly pageSize?: number }, string>(
      async (input, after, signal) => {
        calls.push([input, after, signal]);
        return after === undefined ? { items: ["a"], after: "c1" } : { items: ["b"], after: undefined };
      },
    );
    const signal = new AbortController().signal;
    await expect(operations.page({ pageSize: 5, after: "c1", signal })).resolves.toEqual({
      items: ["b"],
      after: undefined,
    });
    const items: string[] = [];
    for await (const item of operations.list({ pageSize: 5 })) items.push(item);
    expect(items).toEqual(["a", "b"]);
    expect(calls[0]).toEqual([{ pageSize: 5, after: "c1", signal }, "c1", signal]);
    expect(calls.slice(1)).toEqual([
      [{ pageSize: 5 }, undefined, undefined],
      [{ pageSize: 5 }, "c1", undefined],
    ]);
  });

  it("reads the cursor of a next link", () => {
    expect(gateway.nextCursor("https://x.example/v1?page[after]=c2", "GET /v1")).toBe("c2");
    expect(gateway.nextCursor(undefined, "GET /v1")).toBeUndefined();
    expect(() => gateway.nextCursor("/v1?page[after]=%20", "GET /v1")).toThrow(FundusError);
  });

  it("refuses redirects and maps an unreachable service to unavailable", async () => {
    let redirect: RequestRedirect | undefined;
    const reached = gateway.reach(async (request) => {
      redirect = request.redirect;
      return new Response("{}");
    });
    await reached(new Request("https://acme.example/v1"));
    expect(redirect).toBe("error");

    const unreachable = gateway.reach(async () => {
      throw new TypeError("fetch failed");
    });
    const error = await rejection(unreachable(new Request("https://acme.example/v1")));
    expect(error).toMatchObject({ code: "unavailable", status: 503 });
    expect(error.message).toBe(
      "The gateway could not be reached at https://acme.example without a redirect.",
    );
  });

  it("keeps a FundusError of the fetch, also of another copy of the core", async () => {
    const own = new FundusError("forbidden", "No.", { status: 403 });
    await expect(
      gateway.reach(async () => {
        throw own;
      })(new Request("https://acme.example/v1")),
    ).rejects.toBe(own);

    const foreign = Object.assign(new Error("Later."), {
      name: "FundusError",
      code: "rate_limited",
      status: 429,
      details: { retryAfter: 5 },
    });
    const error = await rejection(
      gateway.reach(async () => {
        throw foreign;
      })(new Request("https://acme.example/v1")),
    );
    expect(error).toMatchObject({ code: "rate_limited", status: 429, details: { retryAfter: 5 } });
    expect(error.cause).toBe(foreign);
  });

  it("rethrows the abort of an aborted request", async () => {
    const controller = new AbortController();
    controller.abort();
    const abort = new DOMException("aborted", "AbortError");
    await expect(
      gateway.reach(async () => {
        throw abort;
      })(new Request("https://acme.example/v1", { signal: controller.signal })),
    ).rejects.toBe(abort);
  });
});

describe("query helpers", () => {
  it("builds filters and refuses ones that would change their meaning", () => {
    expect(filterQuery({ status: ["active", null], search: "ada", unset: undefined })).toEqual({
      "filter[status]": "active,null",
      "filter[search]": "ada",
    });
    expect(filterQuery(undefined)).toEqual({});
    for (const filter of [{ "a]": ["x"] }, { a: " " }, { a: [] }, { a: ["x,y"] }, { a: [""] }, { a: 1 }]) {
      expect(() => filterQuery(filter)).toThrow(FundusError);
    }
  });

  it("builds the query of one page", () => {
    expect(listQuery({ filter: { status: ["active"] }, sort: "-createdAt", pageSize: 10 }, "c1")).toEqual({
      "filter[status]": "active",
      sort: "-createdAt",
      "page[size]": 10,
      "page[after]": "c1",
    });
    expect(listQuery(undefined, undefined)).toEqual({});
  });

  it("reads Retry-After in seconds", () => {
    expect(readRetryAfter(new Response(null, { headers: { "retry-after": "12" } }))).toEqual({
      retryAfter: 12,
    });
    expect(readRetryAfter(new Response(null, { headers: { "retry-after": "soon" } }))).toEqual({});
    expect(readRetryAfter(new Response(null))).toEqual({});
  });

  it("gives the request options of a read", () => {
    const signal = new AbortController().signal;
    expect(signalOption(signal)).toEqual({ signal });
    expect(signalOption(undefined)).toEqual({});
    expect(jsonApiAccept).toEqual({ accept: "application/vnd.api+json" });
    expect(Object.isFrozen(jsonApiAccept)).toBe(true);
  });

  it("wraps the module's fetch as a transport", () => {
    const fetchFunction = async () => new Response();
    expect(moduleFetch(fetchFunction)).toEqual({ fetch: fetchFunction });
  });
});
