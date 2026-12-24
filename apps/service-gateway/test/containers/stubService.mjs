/**
 * The stub service of the stub platform's container: a service with an
 * address of its own (`platform.serviceAddresses`), served below
 * `/api/<slug>/` for every slug, over HTTP. The OpenAPI document at
 * `/.well-known/fundus-openapi/v1` declares the operations of `sample` and
 * `limited`, public ones and others; a service that `isDocumented` is off for
 * answers it with `503`, and no other version exists.
 *
 * It answers every other request with `200` (`OPTIONS` with `204`), with CORS
 * headers, a cookie and an `Authorization`, also one no document declares, so
 * a request the gateway should have refused shows. `…/stream` answers one
 * server-sent event.
 */
import { createServer } from "node:http";

/** The servers of an operation that only the installation calls. */
const INTERNAL = [{ url: "http://{serviceHost}" }];

/** An operation without a permission. */
const PUBLIC = { "x-fundus-permission": "public" };

const openApiDocument = JSON.stringify({
  openapi: "3.1.0",
  servers: [{ url: "https://{serviceAddress}" }],
  paths: {
    "/.well-known/fundus-openapi/v1": { get: PUBLIC },
    "/api/sample/v1/requests": { post: PUBLIC, get: { "x-fundus-permission": "read_requests" } },
    "/api/sample/v1/items/{id}": { get: PUBLIC },
    "/api/sample/v1/items/export": { get: { "x-fundus-permission": "export" } },
    "/api/sample/v1/stream": { get: PUBLIC },
    "/api/sample/v1/members": { get: { "x-fundus-permission": "read_members" }, post: {} },
    "/api/sample/v1/reports": { get: { ...PUBLIC, servers: [{ url: "https://{tenantHost}" }] } },
    "/api/sample/v1/jobs": { servers: INTERNAL, get: PUBLIC },
    "/api/sample/v1/health/live": { get: { ...PUBLIC, servers: INTERNAL } },
    "/api/sample/v1/health/ready": { get: PUBLIC },
    "/api/sample/v1/version": { get: PUBLIC },
    "/api/limited/v1/requests": { post: PUBLIC },
    "/api/platform/v1/tenants": { get: PUBLIC },
    "/{any}/sample/v1/secrets": { get: PUBLIC },
  },
});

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
 * @param {{ port: number, isDocumented: boolean, readRequest: (incoming: import("node:http").IncomingMessage) => Promise<object>, record: (value: object) => void }} input - The port, whether it publishes its document, and how a request is read and recorded as `{"serviceRequest":{…}}`.
 */
export function startStubService({ port, isDocumented, readRequest, record }) {
  createServer(async (incoming, response) => {
    const request = await readRequest(incoming);
    // The gateway reads the document without a client address; a request it forwards carries one.
    if (request.headers["x-forwarded-for"] === undefined && request.path.startsWith("/.well-known/")) {
      const isRead = isDocumented && request.path === "/.well-known/fundus-openapi/v1";
      const status = isRead ? 200 : isDocumented ? 404 : 503;
      response.writeHead(status, { "content-type": "application/json" }).end(isRead ? openApiDocument : "{}");
      return;
    }
    record({ serviceRequest: request });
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
  }).listen(port);
}
