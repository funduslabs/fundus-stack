import { createLogger, FundusError, type ILogEntry } from "@fundusstack/platform-sdk/core";
import { defineHandler, H3 } from "h3";
import { describe, expect, it, vi } from "vitest";
import {
  createErrorHandler,
  createErrorMiddleware,
  runIdempotentRequest,
  createMemoryIdempotencyStore,
  createRequestFieldsMiddleware,
  describeOperation,
  type IHttpApplication,
  readRequestFields,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { orThrow } from "./support/orThrow.ts";

/** An h3 app wired like a Nitro service: global middlewares, route middleware and the error handler. */
function createApp(): { readonly app: H3; readonly entries: ILogEntry[] } {
  const entries: ILogEntry[] = [];
  const application: IHttpApplication = {
    logger: createLogger({
      service: { name: "service-test", version: "0.0.0" },
      level: "debug",
      sink: (entry) => entries.push(entry),
    }),
    idempotencyStore: createMemoryIdempotencyStore(),
    server: { shouldValidateResponses: true, trustedProxies: [] },
  };
  const applicationOf = (): IHttpApplication => application;
  const app = new H3({ onError: createErrorHandler({ applicationOf }) });
  app.use(createRequestFieldsMiddleware({ applicationOf }));
  app.use(createErrorMiddleware({ applicationOf }));
  let created = 0;
  app.get(
    "/things/:id",
    defineHandler({
      middleware: [describeOperation({ operationId: "getThing" })],
      handler: (event) => {
        if (event.context.params?.["id"] === "used") {
          throw toHttpError({ code: "conflict", detail: "It is in use.", meta: { users: ["thg_2"] } });
        }
        if (event.context.params?.["id"] === "missing") {
          throw new FundusError("not_found", "No such thing.", { status: 404 });
        }
        return {
          data: { type: "things", id: event.context.params?.["id"] },
          traceId: orThrow(readRequestFields(event)).trace.traceId,
        };
      },
    }),
  );
  app.post(
    "/oauth/token",
    defineHandler({
      middleware: [
        describeOperation({
          operationId: "token",
          errorFormat: { kind: "oauth", contentType: "application/json" },
        }),
      ],
      handler: () => {
        throw new FundusError("invalid_grant", "The code is not valid.", { status: 400 });
      },
    }),
  );
  app.get(
    "/broken",
    defineHandler({
      middleware: [describeOperation({ operationId: "broken" })],
      handler: () => {
        throw new Error("database gone");
      },
    }),
  );
  app.post(
    "/things",
    defineHandler({
      middleware: [
        describeOperation({ operationId: "createThing" }),
        async (event, next) =>
          orThrow(
            await runIdempotentRequest(event, next, {
              scopeOf: (event) => orThrow(readRequestFields(event)).clientAddress,
              retentionOf: () => 60_000,
              storeOf: () => application.idempotencyStore,
            }),
          ),
      ],
      handler: () => {
        created += 1;
        return new Response(JSON.stringify({ data: { type: "things", id: `thg_${created}` } }), {
          status: 201,
          headers: { "content-type": "application/vnd.api+json" },
        });
      },
    }),
  );
  return { app, entries };
}

/** A `POST /things` with the `Idempotency-Key` `key-1`. */
function post(body: string): Request {
  return new Request("http://localhost/things", {
    method: "POST",
    headers: { "content-type": "application/vnd.api+json", "idempotency-key": "key-1" },
    body,
  });
}

describe("Nitro middlewares and error handler", () => {
  it("adds the trace to the response, ignores a request id and writes no access log entry", async () => {
    const { app, entries } = createApp();
    const response = await app.fetch(
      new Request("http://localhost/things/thg_1", {
        headers: { "x-request-id": "req-abc", traceparent: `00-${"a".repeat(32)}-${"b".repeat(16)}-01` },
      }),
    );
    expect(response.status).toBe(200);
    // The trace id is the only correlation id (policy § 10.7 (5)).
    expect(response.headers.has("x-request-id")).toBe(false);
    expect(response.headers.get("traceresponse")).toMatch(
      new RegExp(`^00-${"a".repeat(32)}-[0-9a-f]{16}-01$`, "u"),
    );
    expect(await response.json()).toMatchObject({ traceId: "a".repeat(32) });
    // Only the gateway writes the access log (policy § 10.4 (1)).
    expect(entries).toEqual([]);
  });

  it("writes a thrown FundusError as a JSON:API error document with the trace", async () => {
    const { app } = createApp();
    const response = await app.fetch(
      new Request("http://localhost/things/missing", { headers: { "x-request-id": "req-1" } }),
    );
    expect(response.status).toBe(404);
    expect(response.headers.get("content-type")).toBe("application/vnd.api+json");
    expect(response.headers.has("x-request-id")).toBe(false);
    expect(response.headers.get("traceresponse")).toMatch(/^00-[0-9a-f]{32}-[0-9a-f]{16}-01$/u);
    const document = (await response.json()) as { readonly errors: readonly Record<string, unknown>[] };
    expect(document.errors[0]).toMatchObject({ status: "404", code: "not_found", detail: "No such thing." });
  });

  it("shows the facts of an error in its meta, beside the trace", async () => {
    const { app } = createApp();
    const response = await app.fetch(new Request("http://localhost/things/used"));
    expect(response.status).toBe(409);
    expect(await response.json()).toMatchObject({
      errors: [
        { code: "conflict", meta: { users: ["thg_2"], traceId: expect.stringMatching(/^[0-9a-f]{32}$/u) } },
      ],
    });
  });

  it("answers unknown paths with a JSON:API not_found", async () => {
    const { app } = createApp();
    const unknown = await app.fetch(new Request("http://localhost/elsewhere"));
    expect(unknown.status).toBe(404);
    expect(await unknown.json()).toMatchObject({ errors: [{ code: "not_found" }] });
  });

  it("writes errors in the format the operation declares", async () => {
    const { app } = createApp();
    const response = await app.fetch(new Request("http://localhost/oauth/token", { method: "POST" }));
    expect(response.status).toBe(400);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(await response.json()).toEqual({
      error: "invalid_request",
      error_description: "The code is not valid.",
    });
  });

  it("hides unexpected errors behind a 500 and logs their cause once, without its message", async () => {
    const { app, entries } = createApp();
    const printed = vi.spyOn(console, "error").mockImplementation(() => {});
    const response = await app.fetch(new Request("http://localhost/broken"));
    expect(response.status).toBe(500);
    expect(await response.json()).toMatchObject({
      errors: [{ code: "internal", detail: "The request could not be completed." }],
    });
    expect(printed).not.toHaveBeenCalled();
    printed.mockRestore();
    const errors = entries.filter((entry) => entry.level === "error");
    expect(errors).toHaveLength(1);
    expect(errors[0]).toMatchObject({
      msg: "request failed",
      code: "internal",
      operationId: "broken",
      error: { name: "Error", stack: expect.stringContaining("h3.test.ts") },
    });
    expect(JSON.stringify(entries)).not.toContain("database gone");
  });

  it("replays a request with the same Idempotency-Key and rejects a reused key", async () => {
    const { app } = createApp();
    const body = JSON.stringify({ data: { type: "things", attributes: { name: "A" } } });
    const first = await app.fetch(post(body));
    const second = await app.fetch(post(body));
    expect(first.status).toBe(201);
    expect(second.status).toBe(201);
    expect(await second.json()).toEqual(await first.json());
    expect(second.headers.get("traceresponse")).not.toBe(first.headers.get("traceresponse"));
    const reused = await app.fetch(
      post(JSON.stringify({ data: { type: "things", attributes: { name: "B" } } })),
    );
    expect(reused.status).toBe(422);
    expect(await reused.json()).toMatchObject({ errors: [{ code: "idempotency_key_reused" }] });
  });
});

describe("the scheme of a request", () => {
  /** An app whose only route answers the scheme of its request fields, behind the trusted proxy 10.0.0.1. */
  function schemeApp(trustedProxies: readonly string[] = ["10.0.0.1"]): H3 {
    const application: IHttpApplication = {
      logger: createLogger({ service: { name: "service-test", version: "0.0.0" }, sink: () => {} }),
      idempotencyStore: createMemoryIdempotencyStore(),
      server: { shouldValidateResponses: true, trustedProxies },
    };
    const app = new H3();
    app.use(createRequestFieldsMiddleware({ applicationOf: () => application }));
    app.get("/scheme", (event) => orThrow(readRequestFields(event)).url.protocol);
    app.get("/client", (event) => orThrow(readRequestFields(event)).clientAddress);
    return app;
  }

  /** A request over HTTPS from the address with `X-Forwarded-Proto: http`. */
  function fromAddress(ip: string): Request {
    const request = new Request("https://localhost/scheme", { headers: { "x-forwarded-proto": "http" } });
    Object.defineProperty(request, "ip", { value: ip });
    return request;
  }

  it("takes the scheme of X-Forwarded-Proto from a trusted proxy only", async () => {
    const app = schemeApp();
    expect(await (await app.fetch(fromAddress("10.0.0.1"))).text()).toBe("http:");
    expect(await (await app.fetch(fromAddress("::ffff:10.0.0.1"))).text()).toBe("http:");
    expect(await (await app.fetch(fromAddress("10.0.0.2"))).text()).toBe("https:");
  });

  it("trusts every address of a trusted network in CIDR notation", async () => {
    const app = schemeApp(["10.89.0.0/16", "fd00::/8", "not an address"]);
    expect(await (await app.fetch(fromAddress("10.89.250.11"))).text()).toBe("http:");
    expect(await (await app.fetch(fromAddress("::ffff:10.89.1.1"))).text()).toBe("http:");
    expect(await (await app.fetch(fromAddress("fd12::1"))).text()).toBe("http:");
    expect(await (await app.fetch(fromAddress("10.90.0.1"))).text()).toBe("https:");
  });

  it("takes the client address from X-Forwarded-For behind a trusted network, skipping its proxies", async () => {
    const app = schemeApp(["10.89.0.0/16"]);
    const request = new Request("https://localhost/client", {
      headers: { "x-forwarded-for": "198.51.100.7, 10.89.0.5" },
    });
    Object.defineProperty(request, "ip", { value: "10.89.250.11" });
    expect(await (await app.fetch(request)).text()).toBe("198.51.100.7");
    const untrusted = new Request("https://localhost/client", {
      headers: { "x-forwarded-for": "198.51.100.7" },
    });
    Object.defineProperty(untrusted, "ip", { value: "192.0.2.1" });
    expect(await (await app.fetch(untrusted)).text()).toBe("192.0.2.1");
  });
});
