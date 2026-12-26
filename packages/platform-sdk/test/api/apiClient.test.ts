import { FundusError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { describe, expect, it } from "vitest";
import {
  createJsonApiClient,
  filterQuery,
  jsonApiAccept,
  type IApiError,
  type IJsonApiAnswer,
  listQuery,
  moduleFetch,
  readRetryAfter,
  type IResourcePage,
  signalOption,
} from "@fundusstack/platform-sdk/api";
import { z } from "zod";

const gateway = createJsonApiClient({ service: "gateway" });

/** The schema of a `callers` resource of the tests. */
const callerSchema = z.object({
  id: z.string(),
  name: z.string(),
  nickname: z.string().nullable().exactOptional(),
});

/** An `openapi-fetch` answer: `data` on success, `error` otherwise. */
function answer(status: number, body: unknown, headers: Record<string, string> = {}): IJsonApiAnswer {
  const response = new Response(null, { status, headers });
  return status < 400 ? { data: body, response } : { error: body, response };
}

/** The error of a failed result. */
async function failure(
  result: Promise<IResult<unknown, IApiError>> | IResult<unknown, IApiError>,
): Promise<IApiError> {
  const settled = await result;
  if (settled.isOk) throw new Error("Expected a failure.");
  return settled.error;
}

/** The error of the answer of a transport that could not send its request. */
async function failureOfResponse(response: Promise<Response>): Promise<IApiError> {
  const answered = await response;
  return gateway.toError(answered, await answered.json());
}

describe("createJsonApiClient", () => {
  it("names a client without a service name the service", () => {
    expect(createJsonApiClient({ service: " " }).malformedAnswer("GET /").detail).toBe(
      "The service answered GET / with an unexpected body.",
    );
  });

  it("maps a JSON:API error document with every error and Retry-After", () => {
    const error = gateway.toError(new Response(null, { status: 429, headers: { "retry-after": "30" } }), {
      errors: [
        { code: "rate_limited", title: "Too many", detail: "Slow down.", source: { header: "x" } },
        { code: "other", meta: {} },
      ],
    });
    expect(error).toEqual({
      code: "rate_limited",
      detail: "Slow down.",
      status: 429,
      errors: [{ code: "rate_limited", detail: "Slow down.", source: { header: "x" } }, { code: "other" }],
      retryAfter: 30,
    });
  });

  it("maps an answer without an error document by its status and names the service", () => {
    const error = gateway.toError(new Response(null, { status: 403 }), "<html>");
    expect(error).toMatchObject({ code: "forbidden", status: 403, errors: [] });
    expect(error.detail).toMatch(/^The gateway answered 403/u);
    expect(gateway.toError(new Response(null, { status: 418 }), undefined).code).toBe("internal");
  });

  it("turns a body that is not JSON into internal 502", async () => {
    const error = await failure(gateway.answerOf(Promise.reject(new SyntaxError("Unexpected <"))));
    expect(error).toMatchObject({ code: "internal", status: 502 });
    expect(error.detail).toBe("The gateway answered with a body that is not JSON.");
    await expect(failure(gateway.answerOf(Promise.reject(new TypeError("x"))))).resolves.toMatchObject({
      code: "unavailable",
      cause: expect.any(TypeError),
    });
  });

  it("reads one resource as its attributes and id", async () => {
    const reading = { operation: "GET /v1/me", type: "callers", schema: callerSchema };
    await expect(
      gateway.readResource(
        async () => answer(200, { data: { type: "callers", id: "usr_1", attributes: { name: "A" } } }),
        reading,
      ),
    ).resolves.toEqual(ok({ id: "usr_1", name: "A" }));
    const wrongType = await failure(
      gateway.readResource(
        async () => answer(200, { data: { type: "users", id: "usr_1", attributes: {} } }),
        reading,
      ),
    );
    expect(wrongType).toMatchObject({ code: "internal", status: 502 });
    expect(wrongType.detail).toBe("The gateway answered GET /v1/me with an unexpected body.");
    await expect(failure(gateway.readResource(async () => answer(200, {}), reading))).resolves.toMatchObject({
      code: "internal",
    });
    await expect(
      failure(gateway.readResource(async () => answer(404, { errors: [{ code: "not_found" }] }), reading)),
    ).resolves.toMatchObject({ code: "not_found", status: 404 });
  });

  it("parses a resource with the schema of the reading", () => {
    const reading = { operation: "GET /v1/me", type: "callers", schema: callerSchema };
    const caller = gateway.toResource(
      { type: "callers", id: "usr_1", attributes: { name: "A", nickname: null } },
      reading,
    );
    expect(caller).toEqual(ok({ id: "usr_1", name: "A", nickname: null }));
  });

  it("drops the attributes the schema does not name", () => {
    const reading = { operation: "GET /v1/me", type: "callers", schema: callerSchema };
    expect(
      gateway.toResource({ type: "callers", id: "usr_1", attributes: { name: "A", secret: "s" } }, reading),
    ).toEqual(ok({ id: "usr_1", name: "A" }));
  });

  it("turns a resource that does not match its schema into internal 502", async () => {
    const reading = { operation: "GET /v1/me", type: "callers", schema: callerSchema };
    const wrongAttribute = await failure(
      gateway.toResource({ type: "callers", id: "usr_1", attributes: { name: 1 } }, reading),
    );
    expect(wrongAttribute).toMatchObject({ code: "internal", status: 502 });
    expect(wrongAttribute.detail).toBe("The gateway answered GET /v1/me with an unexpected body.");
    await expect(
      failure(gateway.toResource({ type: "callers", id: "usr_1", attributes: {} }, reading)),
    ).resolves.toMatchObject({ code: "internal", status: 502 });
  });

  it("reads a document with the item reader of the SDK", async () => {
    await expect(
      gateway.readDocument(
        async () => answer(200, { data: { x: 1 } }),
        "GET /v1/x",
        (value) => ok(value),
      ),
    ).resolves.toEqual(ok({ x: 1 }));
  });

  it("reads a page with the cursor of links.next", async () => {
    const page = await gateway.readResourcePage(
      async () => answer(200, { data: [{ id: "a" }], links: { next: "/v1/things?page%5Bafter%5D=c1" } }),
      "GET /v1/things",
      (value) => ok((value as { id: string }).id),
    );
    expect(page).toEqual(ok({ items: ["a"], after: "c1" }));
    const last = await gateway.readResourcePage(
      async () => answer(200, { data: [], links: { next: null } }),
      "GET /v1/things",
      (value) => ok(value),
    );
    expect(last).toEqual(ok({ items: [], after: undefined }));
    for (const body of [
      { data: {} },
      { data: [], links: [] },
      { data: [], links: { next: 1 } },
      { data: [], links: { next: "/v1/things" } },
      { data: [], links: { next: "/v1/things?page[after]=a&page[after]=b" } },
    ]) {
      await expect(
        failure(
          gateway.readResourcePage(
            async () => answer(200, body),
            "GET /v1/things",
            (value) => ok(value),
          ),
        ),
      ).resolves.toMatchObject({ code: "internal", status: 502 });
    }
  });

  it("iterates every page and refuses a repeated cursor", async () => {
    const pages: Record<string, IResourcePage<number>> = {
      first: { items: [1, 2], after: "c1" },
      c1: { items: [3], after: undefined },
    };
    const items: IResult<number, IApiError>[] = [];
    for await (const item of gateway.readPages(async (after) => ok(pages[after ?? "first"]!)))
      items.push(item);
    expect(items).toEqual([ok(1), ok(2), ok(3)]);

    const looping: IResult<number, IApiError>[] = [];
    for await (const item of gateway.readPages(async () => ok({ items: [1], after: "same" })))
      looping.push(item);
    expect(looping.slice(0, 2)).toEqual([ok(1), ok(1)]);
    expect(await failure(looping[2]!)).toMatchObject({ detail: "The gateway repeated the cursor same." });
    expect(looping).toHaveLength(3);
  });

  it("builds list and page on the read of one page", async () => {
    const calls: [unknown, string | undefined, AbortSignal | undefined][] = [];
    const operations = gateway.listOperations<{ readonly pageSize?: number }, string>(
      async (input, after, signal) => {
        calls.push([input, after, signal]);
        return ok(after === undefined ? { items: ["a"], after: "c1" } : { items: ["b"], after: undefined });
      },
    );
    const signal = new AbortController().signal;
    await expect(operations.page({ pageSize: 5, after: "c1", signal })).resolves.toEqual(
      ok({ items: ["b"], after: undefined }),
    );
    const items: IResult<string, IApiError>[] = [];
    for await (const item of operations.list({ pageSize: 5 })) items.push(item);
    expect(items).toEqual([ok("a"), ok("b")]);
    expect(calls[0]).toEqual([{ pageSize: 5, after: "c1", signal }, "c1", signal]);
    expect(calls.slice(1)).toEqual([
      [{ pageSize: 5 }, undefined, undefined],
      [{ pageSize: 5 }, "c1", undefined],
    ]);
  });

  it("reads the cursor of a next link", () => {
    expect(gateway.nextCursor("https://x.example/v1?page[after]=c2", "GET /v1")).toEqual(ok("c2"));
    expect(gateway.nextCursor(undefined, "GET /v1")).toEqual(ok(undefined));
    expect(gateway.nextCursor("/v1?page[after]=%20", "GET /v1")).toMatchObject({
      isOk: false,
      error: { status: 502 },
    });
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
    const error = await failureOfResponse(unreachable(new Request("https://acme.example/v1")));
    expect(error).toMatchObject({ code: "unavailable", status: 503 });
    expect(error.detail).toBe("The gateway could not be reached at https://acme.example without a redirect.");
  });

  it("keeps the code and status of a FundusError of the fetch, also of another copy of the core", async () => {
    const own = new FundusError("forbidden", "No.", { status: 403 });
    await expect(
      failureOfResponse(
        gateway.reach(async () => {
          throw own;
        })(new Request("https://acme.example/v1")),
      ),
    ).resolves.toMatchObject({ code: "forbidden", status: 403, detail: "No." });

    const foreign = Object.assign(new Error("Later."), {
      name: "FundusError",
      code: "rate_limited",
      status: 429,
      details: { retryAfter: 5 },
    });
    const error = await failureOfResponse(
      gateway.reach(async () => {
        throw foreign;
      })(new Request("https://acme.example/v1")),
    );
    expect(error).toMatchObject({ code: "rate_limited", status: 429, detail: "Later.", retryAfter: 5 });
  });

  it("keeps the error objects of a FundusError of the fetch, with the member they point at", async () => {
    const refused = new FundusError("validation_failed", "The URL is refused.", {
      status: 422,
      details: {
        errors: [
          {
            code: "validation_failed",
            detail: "The URL is refused.",
            source: { pointer: "/data/attributes/url" },
          },
        ],
      },
    });
    const error = await failureOfResponse(
      gateway.reach(async () => {
        throw refused;
      })(new Request("https://acme.example/v1")),
    );
    expect(error).toMatchObject({ code: "validation_failed", status: 422 });
    expect(error.errors).toContainEqual(
      expect.objectContaining({ code: "validation_failed", source: { pointer: "/data/attributes/url" } }),
    );
  });

  it("answers an aborted request with client_closed_request", async () => {
    const controller = new AbortController();
    controller.abort();
    const abort = new DOMException("aborted", "AbortError");
    await expect(
      failureOfResponse(
        gateway.reach(async () => {
          throw abort;
        })(new Request("https://acme.example/v1", { signal: controller.signal })),
      ),
    ).resolves.toMatchObject({ code: "client_closed_request", status: 499 });
  });
});

describe("query helpers", () => {
  it("builds filters and refuses ones that would change their meaning", () => {
    expect(filterQuery({ status: ["active", null], search: "ada", unset: undefined })).toEqual(
      ok({ "filter[status]": "active,null", "filter[search]": "ada" }),
    );
    expect(filterQuery(undefined)).toEqual(ok({}));
    for (const filter of [{ "a]": ["x"] }, { a: " " }, { a: [] }, { a: ["x,y"] }, { a: [""] }, { a: 1 }]) {
      expect(filterQuery(filter)).toMatchObject({ isOk: false, error: { code: "bad_request", status: 400 } });
    }
  });

  it("builds the query of one page", () => {
    expect(listQuery({ filter: { status: ["active"] }, sort: "-createdAt", pageSize: 10 }, "c1")).toEqual(
      ok({ "filter[status]": "active", sort: "-createdAt", "page[size]": 10, "page[after]": "c1" }),
    );
    expect(listQuery(undefined, undefined)).toEqual(ok({}));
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
