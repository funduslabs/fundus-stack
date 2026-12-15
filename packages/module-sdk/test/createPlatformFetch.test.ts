import { FundusError } from "@fundusstack/core";
import { describe, expect, it, vi } from "vitest";
import { createPlatformFetch } from "@fundusstack/module-sdk/host";

function recorder(answer: (request: Request) => Response = () => Response.json({ data: [] })) {
  const sent: Request[] = [];
  const fetch = createPlatformFetch({
    send: async (request) => {
      sent.push(request);
      return answer(request);
    },
    requestId: () => "req_1",
  });
  return { fetch, sent };
}

describe("createPlatformFetch", () => {
  it("sends relative paths to the page's origin with the session, a request id and traceparent", async () => {
    const { fetch, sent } = recorder();
    const response = await fetch("/api/mcp-gateway/v1/servers?page[size]=5", { method: "GET" });
    expect(response.status).toBe(200);
    const [request] = sent;
    expect(request?.url).toBe(`${location.origin}/api/mcp-gateway/v1/servers?page[size]=5`);
    expect(request?.credentials).toBe("same-origin");
    expect(request?.redirect).toBe("error");
    expect(request?.headers.get("x-request-id")).toBe("req_1");
    expect(request?.headers.get("traceparent")).toMatch(/^00-[0-9a-f]{32}-[0-9a-f]{16}-01$/);
  });

  it("keeps a traceparent and request id the caller set", async () => {
    const { fetch, sent } = recorder();
    const traceparent = `00-${"a".repeat(32)}-${"b".repeat(16)}-01`;
    await fetch("/x", { headers: { traceparent, "x-request-id": "mine" } });
    expect(sent[0]?.headers.get("traceparent")).toBe(traceparent);
    expect(sent[0]?.headers.get("x-request-id")).toBe("mine");
  });

  it("takes a Request of the page's origin, as @fundusstack/platform-sdk sends", async () => {
    const { fetch, sent } = recorder();
    await fetch(
      new Request(`${location.origin}/api/platform/v1/authz/evaluations`, { method: "POST", body: "{}" }),
    );
    expect(sent[0]?.method).toBe("POST");
    expect(await sent[0]?.text()).toBe("{}");
  });

  it.each([
    "https://evil.example/api",
    "//evil.example/api",
    "api/relative",
    "/\\evil.example",
    // The URL parser drops tabs and newlines: these would become //evil.example.
    "/\t/evil.example/api",
    "/\n/evil.example/api",
  ])("refuses %s", async (input) => {
    const { fetch, sent } = recorder();
    await expect(fetch(input)).rejects.toMatchObject({ code: "forbidden" });
    expect(sent).toEqual([]);
  });

  it("refuses URLs and requests of another origin", async () => {
    const { fetch } = recorder();
    await expect(fetch(new URL("https://evil.example/x"))).rejects.toMatchObject({ code: "forbidden" });
    await expect(fetch(new Request("https://evil.example/x"))).rejects.toMatchObject({ code: "forbidden" });
  });

  it.each(["Authorization", "Cookie", "Proxy-Authorization"])(
    "refuses a %s header of the module",
    async (header) => {
      const { fetch, sent } = recorder();
      await expect(fetch("/x", { headers: { [header]: "Bearer x" } })).rejects.toMatchObject({
        code: "forbidden",
      });
      expect(sent).toEqual([]);
    },
  );

  it("throws a JSON:API error answer as FundusError", async () => {
    const { fetch } = recorder(() =>
      Response.json(
        {
          errors: [
            {
              status: "409",
              code: "server_exists",
              detail: "A server with this name exists.",
              source: { pointer: "/data/attributes/name" },
            },
            { status: "409", code: "other" },
          ],
        },
        { status: 409, headers: { "content-type": "application/vnd.api+json" } },
      ),
    );
    const error = await fetch("/x", { method: "POST" }).catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(FundusError);
    expect(error).toMatchObject({
      code: "server_exists",
      message: "A server with this name exists.",
      status: 409,
      details: {
        errors: [
          {
            code: "server_exists",
            detail: "A server with this name exists.",
            source: { pointer: "/data/attributes/name" },
          },
          { code: "other" },
        ],
      },
    });
  });

  it("keeps Retry-After of an error answer in details.retryAfter", async () => {
    const limited = createPlatformFetch({
      send: async () =>
        Response.json(
          { errors: [{ status: "429", code: "rate_limited", detail: "Slow down." }] },
          { status: 429, headers: { "content-type": "application/vnd.api+json", "retry-after": "30" } },
        ),
    });
    await expect(limited("/x")).rejects.toMatchObject({
      code: "rate_limited",
      status: 429,
      details: { errors: [{ code: "rate_limited", detail: "Slow down." }], retryAfter: 30 },
    });
    const unavailable = createPlatformFetch({
      send: async () => new Response("<html>", { status: 503, headers: { "retry-after": "5" } }),
    });
    await expect(unavailable("/x")).rejects.toMatchObject({ status: 503, details: { retryAfter: 5 } });
    const dated = createPlatformFetch({
      send: async () =>
        new Response(null, { status: 503, headers: { "retry-after": "Wed, 21 Oct 2026 07:28:00 GMT" } }),
    });
    const error = await dated("/x").catch((caught: unknown) => caught);
    expect((error as FundusError).details).not.toHaveProperty("retryAfter");
  });

  it("maps an error answer without a document by its status, in the user's language", async () => {
    const fetch = createPlatformFetch({
      language: "de",
      send: async () => new Response("<html>", { status: 404, headers: { "content-type": "text/html" } }),
    });
    await expect(fetch("/x")).rejects.toMatchObject({
      code: "not_found",
      status: 404,
      message: "Die Anfrage ist fehlgeschlagen (404).",
    });
  });

  it("reports a platform it cannot reach (or a redirect) as unavailable", async () => {
    const fetch = createPlatformFetch({
      send: async () => {
        throw new TypeError("fetch failed");
      },
    });
    await expect(fetch("/x")).rejects.toMatchObject({
      code: "unavailable",
      status: 503,
      message: "The platform could not be reached.",
    });
  });

  it("passes an abort through", async () => {
    const controller = new AbortController();
    const abort = new DOMException("aborted", "AbortError");
    const fetch = createPlatformFetch({
      send: async () => {
        controller.abort(abort);
        throw abort;
      },
    });
    await expect(fetch("/x", { signal: controller.signal })).rejects.toBe(abort);
  });
});

describe("the default request id", () => {
  it("is a random UUID without crypto.randomUUID (pages outside a secure context)", async () => {
    vi.stubGlobal("crypto", { getRandomValues: globalThis.crypto.getRandomValues.bind(globalThis.crypto) });
    try {
      let sent: Request | undefined;
      const fetch = createPlatformFetch({
        send: async (request) => {
          sent = request;
          return new Response(null, { status: 204 });
        },
      });
      await fetch("/api/platform/v1/organization");
      expect(sent?.headers.get("x-request-id")).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/u,
      );
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
