/**
 * The stub service of the stub platform's container: a service with an
 * address of its own (`platform.serviceAddresses`), served below
 * `/api/<slug>/` for every slug, over HTTP. The OpenAPI document at
 * `/.well-known/fundus-openapi/v1` is the one `documentOf` returns, `503`
 * without one, and no other version exists.
 *
 * It answers every other request with `200` (`OPTIONS` with `204`), with CORS
 * headers, a cookie and an `Authorization`, also one no document declares, so
 * a request the gateway should have refused shows. `…/stream` answers one
 * server-sent event. `…/half-read` stops reading a body after its first bytes, answers `413` and leaves the connection
 * open, so the rest of the body is still in it. `…/closing` reads 1 MB, answers `413` and closes the connection while the
 * rest arrives, `…/cut-off` closes it without an answer. A long body is recorded as its number of bytes.
 */
import { createServer } from "node:http";

/** The servers of an operation that only the installation calls. */
const INTERNAL = [{ url: "http://{serviceHost}" }];

/** The servers of an operation at the public address of the service. */
const ADDRESS = [{ url: "https://{serviceAddress}" }];

/** An operation without a permission, but for no address in particular. */
const PUBLIC = { "x-fundus-permission": "public" };

/** An operation of the public address. */
const SERVED = { ...PUBLIC, servers: ADDRESS };

/** How much of a body `…/closing` and `…/cut-off` read. */
const READ_BEFORE_CLOSING_BYTES = 1_000_000;

/** The longest body that is recorded as it is. */
const RECORDED_BODY_LENGTH = 1_000;

/** The document of `sample` and `limited`: operations of the address and others. */
export const SAMPLE_DOCUMENT = {
  openapi: "3.1.0",
  servers: ADDRESS,
  paths: {
    "/.well-known/fundus-openapi/v1": { get: SERVED },
    "/api/sample/v1/requests": { post: SERVED, get: { "x-fundus-permission": "read_requests" } },
    "/api/sample/v1/items/{id}": { get: SERVED },
    "/api/sample/v1/items/export": { get: { "x-fundus-permission": "export", servers: ADDRESS } },
    "/api/sample/v1/orders/{id}": { post: SERVED },
    "/api/sample/v1/orders/{id}:cancel": { post: { "x-fundus-permission": "cancel" } },
    "/api/sample/v1/items/{id}.pdf": { get: { "x-fundus-permission": "print" } },
    "/api/sample/v1/codes/{id}:redeem": { post: SERVED },
    "/api/sample/v1/notices": { servers: ADDRESS, get: PUBLIC },
    "/api/sample/v1/uploads": { post: SERVED },
    "/api/sample/v1/half-read": { post: SERVED },
    "/api/sample/v1/closing": { post: SERVED },
    "/api/sample/v1/cut-off": { post: SERVED },
    "/api/sample/v1/stream": { get: SERVED },
    "/api/sample/v1/members": { get: { "x-fundus-permission": "read_members" }, post: {} },
    "/api/sample/v1/drafts": { get: PUBLIC },
    "/api/sample/v1/reports": { get: { ...PUBLIC, servers: [{ url: "https://{tenantHost}" }] } },
    "/api/sample/v1/jobs": { servers: INTERNAL, get: PUBLIC },
    "/api/sample/v1/health/live": { get: { ...PUBLIC, servers: INTERNAL } },
    "/api/sample/v1/health/ready": { get: SERVED },
    "/api/sample/v1/version": { get: SERVED },
    "/api/limited/v1/requests": { post: SERVED },
    "/api/platform/v1/tenants": { get: SERVED },
    "/{any}/sample/v1/secrets": { get: SERVED },
  },
};

/** The document of `changing` with its one operation, public or withdrawn from the public. */
export function changingDocumentOf(isPublic) {
  const operation = isPublic ? SERVED : { "x-fundus-permission": "write_requests" };
  return { openapi: "3.1.0", paths: { "/api/changing/v1/requests": { post: operation } } };
}

/** What every answer carries besides its body: the service's own CORS, and credentials no client may get. */
const ANSWER_HEADERS = {
  "access-control-allow-origin": "https://website.test",
  "access-control-expose-headers": "Retry-After",
  vary: "Origin",
  "set-cookie": "stub=1; Path=/",
  authorization: "Bearer of-the-service",
};

/**
 * Starts the stub service.
 *
 * @param {{ port: number, documentOf: () => object | undefined, readRequest: (incoming: import("node:http").IncomingMessage) => Promise<object>, record: (value: object) => void }} input - The port, its document (`undefined`: it cannot be read), and how a request is read and recorded as `{"serviceRequest":{…}}`.
 */
export function startStubService({ port, documentOf, readRequest, record }) {
  createServer((incoming, response) => {
    serve(incoming, response).catch(() => response.destroy());
  }).listen(port);

  /** Answers one request as described in the file comment. */
  async function serve(incoming, response) {
    if (incoming.url.endsWith("/half-read")) {
      incoming.once("data", () => {
        incoming.pause();
        response.writeHead(413, { ...ANSWER_HEADERS, "content-type": "application/json" }).end("{}");
      });
      return;
    }
    if (incoming.url.endsWith("/closing") || incoming.url.endsWith("/cut-off")) {
      let bytes = 0;
      incoming.on("error", () => {});
      incoming.on("data", (chunk) => {
        const wasRead = bytes > READ_BEFORE_CLOSING_BYTES;
        bytes += chunk.length;
        if (wasRead || bytes <= READ_BEFORE_CLOSING_BYTES) return;
        incoming.pause();
        if (incoming.url.endsWith("/cut-off")) return incoming.socket.destroy();
        response.writeHead(413, {
          ...ANSWER_HEADERS,
          connection: "close",
          "content-type": "application/json",
        });
        response.end("{}");
      });
      return;
    }
    const request = await readRequest(incoming);
    // The gateway reads the document without a client address; a request it forwards carries one.
    if (request.headers["x-forwarded-for"] === undefined && request.path.startsWith("/.well-known/")) {
      const document = documentOf();
      const isRead = document !== undefined && request.path === "/.well-known/fundus-openapi/v1";
      const status = isRead ? 200 : document === undefined ? 503 : 404;
      response.writeHead(status, { "content-type": "application/json" });
      response.end(JSON.stringify(isRead ? document : {}));
      return;
    }
    const { body } = request;
    const recorded = body.length > RECORDED_BODY_LENGTH ? `<${Buffer.byteLength(body)} bytes>` : body;
    record({ serviceRequest: { ...request, body: recorded } });
    if (request.method === "OPTIONS") {
      response.writeHead(204, { ...ANSWER_HEADERS, "access-control-allow-methods": "POST" }).end();
      return;
    }
    if (request.path.endsWith("/stream")) {
      response.writeHead(200, { ...ANSWER_HEADERS, "content-type": "text/event-stream" });
      response.end("data: one\n\n");
      return;
    }
    response.writeHead(200, { ...ANSWER_HEADERS, "content-type": "application/json" }).end('{"ok":true}');
  }
}
