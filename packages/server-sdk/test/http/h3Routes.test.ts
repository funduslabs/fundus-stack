import { createHash } from "node:crypto";
import { createLogger, ok } from "@fundusstack/platform-sdk/core";
import { defineHandler, H3 } from "h3";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import {
  createErrorHandler,
  createErrorMiddleware,
  runIdempotentRequest,
  createMemoryIdempotencyStore,
  createRequestFieldsMiddleware,
  respondToOperation,
  describeOperation,
  type IHttpApplication,
  type IIdempotencyStore,
  JSON_API_MEDIA_TYPE,
  readRequestFields,
  readRequestText,
  readValidatedHeaders,
  readValidatedPath,
  readValidatedQuery,
  readValidatedRequestBody,
} from "@fundusstack/server-sdk/http";
import { orThrow } from "./support/orThrow.ts";

/** The body of a `things` document. */
const thingsDocumentSchema = z.object({
  data: z.object({ type: z.literal("things"), id: z.string(), attributes: z.object({ name: z.string() }) }),
});

/** The successful response of the routes below. */
const THING_RESPONSE = { contentType: JSON_API_MEDIA_TYPE, schema: thingsDocumentSchema, headers: ["ETag"] };

/** An h3 app wired like a Nitro service, with routes that use the input readers and the response middleware. */
function createApp(): H3 {
  const application: IHttpApplication = {
    logger: createLogger({
      service: { name: "service-test", version: "0.0.0" },
      level: "error",
      sink: () => undefined,
    }),
    idempotencyStore: createMemoryIdempotencyStore(),
    server: { shouldValidateResponses: true, trustedProxies: [] },
  };
  const applicationOf = (): IHttpApplication => application;
  const app = new H3({ onError: createErrorHandler({ applicationOf }) });
  app.use(createRequestFieldsMiddleware({ applicationOf }));
  app.use(createErrorMiddleware({ applicationOf }));
  app.get(
    "/things/:id",
    defineHandler({
      middleware: [
        describeOperation({ operationId: "getThing" }),
        async (event, next) =>
          orThrow(
            await respondToOperation(event, next, { responses: { "200": THING_RESPONSE }, applicationOf }),
          ),
      ],
      handler: async (event) => {
        const path = orThrow(await readValidatedPath(event, z.object({ id: z.string().startsWith("thg_") })));
        const query = orThrow(
          await readValidatedQuery(event, {
            schema: z.object({
              "page[size]": z.coerce.number().int().max(200).optional(),
              broken: z.string().optional(),
            }),
          }),
        );
        const name = query.broken === undefined ? `size ${query["page[size]"] ?? 50}` : 42;
        return { status: 200, document: { data: { type: "things", id: path.id, attributes: { name } } } };
      },
    }),
  );
  app.get(
    "/things",
    defineHandler({
      middleware: [
        describeOperation({ operationId: "listThings" }),
        async (event, next) =>
          orThrow(
            await respondToOperation(event, next, {
              responses: { "200": { contentType: JSON_API_MEDIA_TYPE } },
              applicationOf,
            }),
          ),
      ],
      handler: async (event) => {
        const query = orThrow(
          await readValidatedQuery(event, {
            schema: z.object({
              "page[size]": z.coerce.number().int().optional(),
              "filter[tag]": z.array(z.string()).optional(),
            }),
          }),
        );
        return { status: 200, document: { meta: query } };
      },
    }),
  );
  app.delete(
    "/things/:id",
    defineHandler({
      middleware: [
        describeOperation({ operationId: "deleteThing" }),
        async (event, next) =>
          orThrow(await respondToOperation(event, next, { responses: { "204": {} }, applicationOf })),
      ],
      handler: () => ({ status: 202 }),
    }),
  );
  app.patch(
    "/things/:id",
    defineHandler({
      middleware: [
        describeOperation({ operationId: "updateThing" }),
        async (event, next) =>
          orThrow(
            await respondToOperation(event, next, { responses: { "200": THING_RESPONSE }, applicationOf }),
          ),
      ],
      handler: async (event) => {
        const headers = orThrow(readValidatedHeaders(event, z.object({ "if-match": z.string() })));
        const body = orThrow(
          await readValidatedRequestBody(event, {
            schema: z.object({ data: z.object({ attributes: z.object({ name: z.string().min(1) }) }) }),
            contentType: JSON_API_MEDIA_TYPE,
          }),
        );
        return {
          status: 200,
          document: { data: { type: "things", id: "thg_1", attributes: body.data.attributes } },
          headers: { "x-if-match": headers["if-match"] },
        };
      },
    }),
  );
  let created = 0;
  app.post(
    "/oauth/token",
    defineHandler({
      middleware: [
        describeOperation({
          operationId: "token",
          errorFormat: { kind: "oauth", contentType: "application/json" },
        }),
        async (event, next) =>
          orThrow(
            await runIdempotentRequest(event, next, {
              scopeOf: (event) => orThrow(readRequestFields(event)).clientAddress,
              retentionOf: () => 60_000,
              storeOf: () => application.idempotencyStore,
            }),
          ),
        async (event, next) =>
          orThrow(
            await respondToOperation(event, next, {
              responses: {
                "200": { contentType: "application/json", schema: z.object({ access_token: z.string() }) },
              },
              applicationOf,
            }),
          ),
      ],
      handler: async (event) => {
        orThrow(
          await readValidatedRequestBody(event, {
            schema: z.object({ grant_type: z.literal("client_credentials") }),
            contentType: "application/x-www-form-urlencoded",
            validationError: ({ operationId }) => ({
              code: "unsupported_grant_type",
              detail: `Not supported by ${operationId}.`,
            }),
          }),
        );
        created += 1;
        return {
          status: 200,
          document: { access_token: `token-${created}` },
          headers: { "cache-control": "no-store" },
        };
      },
    }),
  );
  app.post(
    "/secrets",
    defineHandler({
      middleware: [
        describeOperation({ operationId: "createSecret" }),
        async (event, next) =>
          orThrow(
            await runIdempotentRequest(event, next, {
              scopeOf: (event) => orThrow(readRequestFields(event)).clientAddress,
              retentionOf: () => 60_000,
              storeOf: () => application.idempotencyStore,
              replay: "conflict",
            }),
          ),
        async (event, next) =>
          orThrow(
            await respondToOperation(event, next, {
              responses: {
                "201": { contentType: "application/json", schema: z.object({ secret: z.string() }) },
              },
              applicationOf,
            }),
          ),
      ],
      handler: () => ({ status: 201, document: { secret: "shown-once" } }),
    }),
  );
  app.post(
    "/files",
    defineHandler({
      middleware: [
        describeOperation({ operationId: "createFile", maxBodyBytes: 2_097_152 }),
        async (event, next) =>
          orThrow(
            await runIdempotentRequest(event, next, {
              scopeOf: () => "all",
              retentionOf: () => 60_000,
              storeOf: () => application.idempotencyStore,
            }),
          ),
      ],
      handler: async (event) => String(orThrow(await readRequestText(event)).length),
    }),
  );
  return app;
}

/** The error objects of a JSON:API error response. */
async function errorsOf(response: Response): Promise<readonly Record<string, unknown>[]> {
  return ((await response.json()) as { readonly errors: readonly Record<string, unknown>[] }).errors;
}

/** A `PATCH /things/thg_1` with the given headers and body. */
function patch(headers: Readonly<Record<string, string>>, body: string): Request {
  return new Request("http://localhost/things/thg_1", { method: "PATCH", headers, body });
}

/** A token request with the `Idempotency-Key` `key-1`. */
function tokenRequest(): Request {
  return new Request("http://localhost/oauth/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded", "idempotency-key": "key-1" },
    body: "grant_type=client_credentials",
  });
}

describe("input readers of file routes", () => {
  it("coerces query parameters and validates path parameters", async () => {
    const response = await createApp().fetch(new Request("http://localhost/things/thg_1?page[size]=20"));
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ data: { id: "thg_1", attributes: { name: "size 20" } } });
  });

  it("answers an undeclared or invalid query parameter with one error per problem", async () => {
    const unknown = await createApp().fetch(new Request("http://localhost/things/thg_1?sort=name"));
    expect(unknown.status).toBe(400);
    expect(await errorsOf(unknown)).toMatchObject([
      {
        code: "invalid_request",
        detail: "The query parameter sort is not supported.",
        source: { parameter: "sort" },
      },
    ]);
    const invalid = await createApp().fetch(new Request("http://localhost/things/thg_1?page[size]=500"));
    expect(invalid.status).toBe(400);
    expect(await errorsOf(invalid)).toMatchObject([
      { code: "invalid_request", source: { parameter: "page[size]" } },
    ]);
  });

  it("takes the last value of a repeated parameter unless the schema declares an array", async () => {
    const response = await createApp().fetch(
      new Request("http://localhost/things?page[size]=10&page[size]=20&filter[tag]=a&filter[tag]=b"),
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ meta: { "page[size]": 20, "filter[tag]": ["a", "b"] } });
  });

  it("answers a malformed path parameter with 404", async () => {
    const response = await createApp().fetch(new Request("http://localhost/things/other"));
    expect(response.status).toBe(404);
    expect(await errorsOf(response)).toMatchObject([{ code: "not_found" }]);
  });

  it("requires If-Match and checks the media type and the body", async () => {
    const app = createApp();
    const document = JSON.stringify({ data: { attributes: { name: "A" } } });
    const missing = await app.fetch(patch({ "content-type": JSON_API_MEDIA_TYPE }, document));
    expect(missing.status).toBe(428);
    expect(await errorsOf(missing)).toMatchObject([
      { code: "precondition_required", source: { header: "If-Match" } },
    ]);
    const wrongType = await app.fetch(
      patch({ "if-match": '"x"', "content-type": "application/json" }, document),
    );
    expect(wrongType.status).toBe(415);
    const malformed = await app.fetch(patch({ "if-match": '"x"', "content-type": JSON_API_MEDIA_TYPE }, "{"));
    expect(malformed.status).toBe(400);
    expect(await errorsOf(malformed)).toMatchObject([{ detail: "The request body is not valid JSON." }]);
    const invalid = await app.fetch(
      patch(
        { "if-match": '"x"', "content-type": JSON_API_MEDIA_TYPE },
        JSON.stringify({ data: { attributes: { name: "" } } }),
      ),
    );
    expect(await errorsOf(invalid)).toMatchObject([{ source: { pointer: "/data/attributes/name" } }]);
    const valid = await app.fetch(
      patch({ "if-match": '"x"', "content-type": JSON_API_MEDIA_TYPE }, document),
    );
    expect(valid.status).toBe(200);
    expect(valid.headers.get("x-if-match")).toBe('"x"');
  });

  it("lets a route choose the error of a body that does not match", async () => {
    const response = await createApp().fetch(
      new Request("http://localhost/oauth/token", {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
        body: "grant_type=password",
      }),
    );
    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({
      error: "invalid_request",
      error_description: "Not supported by token.",
    });
  });
});

describe("response middleware", () => {
  it("writes the result with the documented media type and a computed ETag", async () => {
    const response = await createApp().fetch(new Request("http://localhost/things/thg_1"));
    expect(response.headers.get("content-type")).toBe(JSON_API_MEDIA_TYPE);
    expect(response.headers.get("etag")).toMatch(/^"[\w-]+"$/u);
    expect(response.headers.get("traceresponse")).toMatch(/^00-[0-9a-f]{32}-[0-9a-f]{16}-01$/u);
  });

  it("answers 406 when Accept rules out the response", async () => {
    const response = await createApp().fetch(
      new Request("http://localhost/things/thg_1", { headers: { accept: "text/html" } }),
    );
    expect(response.status).toBe(406);
    expect(await errorsOf(response)).toMatchObject([
      { code: "not_acceptable", source: { header: "Accept" } },
    ]);
  });

  it("fails a result that does not match the documented schema when validation is on", async () => {
    const response = await createApp().fetch(new Request("http://localhost/things/thg_1?broken=yes"));
    expect(response.status).toBe(500);
    expect(await errorsOf(response)).toMatchObject([{ code: "invalid_response" }]);
  });

  it("fails an undocumented status when validation is on", async () => {
    const response = await createApp().fetch(
      new Request("http://localhost/things/thg_1", { method: "DELETE" }),
    );
    expect(response.status).toBe(500);
    expect(await errorsOf(response)).toMatchObject([
      { code: "invalid_response", detail: "The service produced an undocumented response." },
    ]);
  });

  it("stores the written response for Idempotency-Key", async () => {
    const app = createApp();
    const first = await app.fetch(tokenRequest());
    const second = await app.fetch(tokenRequest());
    expect(first.headers.get("content-type")).toBe("application/json");
    expect(second.headers.get("cache-control")).toBe("no-store");
    expect(await second.json()).toEqual(await first.json());
  });

  it("never replays a response with secrets and answers the retry with 409", async () => {
    const app = createApp();
    const secretRequest = () =>
      new Request("http://localhost/secrets", { method: "POST", headers: { "idempotency-key": "key-2" } });
    const first = await app.fetch(secretRequest());
    expect(first.status).toBe(201);
    const second = await app.fetch(secretRequest());
    expect(second.status).toBe(409);
    const errors = await errorsOf(second);
    expect(JSON.stringify(errors)).not.toContain("shown-once");
    expect(errors).toMatchObject([{ code: "conflict" }]);
  });

  it("stores an HMAC of a request with a secret in its body, not a hash anybody could recompute", async () => {
    const memory = createMemoryIdempotencyStore();
    const fingerprints: string[] = [];
    const store: IIdempotencyStore = {
      ...memory,
      claim: (key, record) => {
        fingerprints.push(record.fingerprint);
        return memory.claim(key, record);
      },
    };
    const body = JSON.stringify({ value: "test-value" });
    const keys = ["key-of-acme", "key-of-acme", "key-of-globex"];
    for (const fingerprintKey of keys) {
      const app = new H3();
      const applicationOf = (): IHttpApplication => ({
        logger: createLogger({
          service: { name: "service-test", version: "0.0.0" },
          level: "error",
          sink: () => undefined,
        }),
        idempotencyStore: store,
        server: { shouldValidateResponses: true, trustedProxies: [] },
      });
      app.use(createRequestFieldsMiddleware({ applicationOf }));
      app.post(
        "/secrets",
        defineHandler({
          middleware: [
            describeOperation({ operationId: "createSecret" }),
            async (event, next) =>
              orThrow(
                await runIdempotentRequest(event, next, {
                  scopeOf: () => fingerprintKey,
                  retentionOf: () => 60_000,
                  storeOf: () => store,
                  fingerprintKeyOf: async () => ok(fingerprintKey),
                }),
              ),
          ],
          handler: () => new Response("{}", { status: 201 }),
        }),
      );
      const headers = { "idempotency-key": "key-1" };
      const answer = await app.fetch(
        new Request("http://localhost/secrets", { method: "POST", headers, body }),
      );
      expect(answer.status).toBe(201);
    }
    const [first, retry, other] = fingerprints;
    expect(first).toBe(retry);
    expect(first).not.toBe(other);
    expect(first).not.toBe(createHash("sha256").update(`POST /secrets\n${body}`).digest("base64url"));
  });
});

describe("the limit of a request body", () => {
  const KIB = 1024;

  /** A request whose body arrives in chunks of 64 KiB, and how many bytes of it were taken so far. */
  function streamedRequest(path: string, bytes: number, headers: Record<string, string> = {}) {
    const taken = { bytes: 0 };
    const body = new ReadableStream<Uint8Array>(
      {
        pull: (controller) => {
          if (taken.bytes >= bytes) {
            controller.close();
            return;
          }
          const chunk = new Uint8Array(Math.min(64 * KIB, bytes - taken.bytes)).fill(120);
          taken.bytes += chunk.byteLength;
          controller.enqueue(chunk);
        },
      },
      { highWaterMark: 0 },
    );
    const request = new Request(`http://localhost${path}`, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded", ...headers },
      body,
      duplex: "half",
    } as RequestInit);
    return { request, taken };
  }

  it.each([
    ["without a key", {}],
    ["with an Idempotency-Key", { "idempotency-key": "key-1" }],
    ["with a wrong Content-Length", { "content-length": "10" }],
    ["with a key and a wrong Content-Length", { "idempotency-key": "key-1", "content-length": "10" }],
  ])("refuses a body of 64 MiB %s and stops reading it", async (_, headers) => {
    const { request, taken } = streamedRequest("/oauth/token", 64 * KIB * KIB, headers);
    const response = await createApp().fetch(request);
    expect(response.status).toBe(413);
    expect(response.headers.get("connection")).toBe("close");
    expect(taken.bytes).toBeLessThan(3 * KIB * KIB);
  });

  it("reads a body slightly above the limit to its end and keeps the connection", async () => {
    const { request, taken } = streamedRequest("/oauth/token", 1200 * KIB, { "idempotency-key": "key-1" });
    const response = await createApp().fetch(request);
    expect(response.status).toBe(413);
    expect(response.headers.has("connection")).toBe(false);
    expect(taken.bytes).toBe(1200 * KIB);
  });

  it("refuses a declared length above the limit without reading anything", async () => {
    const { request, taken } = streamedRequest("/oauth/token", 2048 * KIB, {
      "content-length": String(2048 * KIB),
    });
    expect((await createApp().fetch(request)).status).toBe(413);
    expect(taken.bytes).toBe(0);
  });

  it("stores nothing for the key of a refused body", async () => {
    const app = createApp();
    const refused = streamedRequest("/oauth/token", 1200 * KIB, { "idempotency-key": "key-1" });
    expect((await app.fetch(refused.request)).status).toBe(413);
    const accepted = await app.fetch(
      new Request("http://localhost/oauth/token", {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded", "idempotency-key": "key-1" },
        body: "grant_type=client_credentials",
      }),
    );
    expect(accepted.status).toBe(200);
  });

  it("takes the limit an operation names, with and without a key", async () => {
    const read = async (headers: Record<string, string>, bytes: number) =>
      (await createApp().fetch(streamedRequest("/files", bytes, headers).request)).status;
    expect(await read({}, 2048 * KIB)).toBe(200);
    expect(await read({ "idempotency-key": "key-1" }, 2048 * KIB)).toBe(200);
    expect(await read({}, 2049 * KIB)).toBe(413);
    expect(await read({ "idempotency-key": "key-1" }, 2049 * KIB)).toBe(413);
  });
});
