/**
 * @file The stub product of the service tests, a server of the test's own in
 * a container (policy 06 § 6.3 (10)): the scenarios provoke its failures.
 * It runs as TypeScript in Node.js without dependencies. It serves HTTPS
 * on `PORT` with the run's product certificate (`TLS_CERT`, `TLS_KEY`) and
 * plays every test product under its slug: their manifests
 * (`/<product>/.well-known/fundus-manifest`, not recorded; `moved`'s as a
 * redirect to the one of `notes`, `garbled`'s as malformed JSON; failing
 * as set) and their OpenAPI documents (`/<product>/.well-known/fundus-openapi/v1`,
 * not recorded: one path, `/api/<product>/v1/items/{id}`). As the service
 * `front` with an address of its own it has a document at the root
 * (`/.well-known/fundus-openapi/v1`). It answers every
 * other request with `200 {"ok":true,…}` (`…/teapot` with `418`, `…/slow`
 * after the gateway's forward timeout, `…/broken` by closing the connection,
 * `…/stream/<kind>` with server-sent events and `…/download/<kind>` with the
 * same bytes as `application/octet-stream`, `…/mcp` with the answer of the run's MCP server, a
 * path set to fail with `503` as often as set). Below `/modules/notes/` it
 * serves the build of the sample module (`MODULE_DIRECTORY`), as `text/html`
 * so the platform must set the media type itself; `redirect.js` there answers
 * with a redirect and a missing file with `404`. A file set for a path is
 * answered with its text instead, below any path: a new build of a module.
 *
 * It writes one JSON line on stdout per recorded request (`{"request":…}`),
 * per answer the platform closed before it ended (`{"closedEarly":…}`) and
 * per manifest read (`{"manifestRead":…}`), which the test reads from the
 * container's log. The test sets the failures on `CONTROL_PORT`:
 * `POST /fail-next {path, count}`, `/fail-manifest {product, failure?}`,
 * `/serve-module-file {path, body}` and `/clear`.
 */
import { readFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { createServer as createHttpServer, type ServerResponse } from "node:http";
import { createServer } from "node:https";
import { join, normalize } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { forwardToMcpServer } from "./forwardToMcpServer.ts";
import { answerWithEventStream } from "./answerWithEventStream.ts";
import { FORWARD_TIMEOUT_MS } from "./gatewayDurations.ts";
import { readIncomingRequest } from "./readIncomingRequest.ts";
import { stubManifests } from "./stubManifests.ts";

/** `/<product>/.well-known/fundus-manifest`. */
const MANIFEST_PATTERN = /^\/([a-z-]+)\/\.well-known\/fundus-manifest$/;

/** `/<product>/.well-known/fundus-openapi/v1`. */
const OPENAPI_PATTERN = /^\/([a-z-]+)\/\.well-known\/fundus-openapi\/v1$/;

/** The OpenAPI document of the service `front`: one operation for its public address, one that is only public, one for signed-in people. */
const FRONT_DOCUMENT = {
  openapi: "3.1.0",
  paths: {
    "/api/front/v1/requests": {
      post: { "x-fundus-permission": "public", servers: [{ url: "https://{serviceAddress}" }] },
    },
    "/api/front/v1/drafts": { get: { "x-fundus-permission": "public" } },
    "/api/front/v1/members": { get: { "x-fundus-permission": "read_members" } },
  },
};

/** `/…/stream/<kind>`: an answer of server-sent events; `/…/download/<kind>`: the same bytes as a plain stream. */
const STREAM_PATTERN = /\/(stream|download)\/(long|idle|silent|dead|endless)$/;

/** `/modules/notes/<path>`: a file of the sample module, at the module address of `notes`. */
const MODULE_FILE_PATTERN = /^\/modules\/notes\/([^?]+)/;

/** How long `/…/slow` takes, longer than the gateway's `durations.forwardTimeout` in the tests. */
const SLOW_MS = FORWARD_TIMEOUT_MS + 1000;

/** How a product's manifest fails: unreachable (`503`), a manifest the platform refuses, or one for another platform version. */
type ManifestFailure = "unavailable" | "invalid" | "earlier" | "later";

/** The platform range of a product's earlier and later version: no platform under test has either. */
const OTHER_PLATFORMS = { earlier: "^0.1", later: "^0.9999" } as const;

let failuresByPath = new Map<string, number>();
let manifestFailures = new Map<string, ManifestFailure>();
let moduleFiles = new Map<string, string>();

/** Writes one record for the test. */
function record(value: unknown): void {
  process.stdout.write(`${JSON.stringify(value)}\n`);
}

/** Answers a request for a product's manifest, `404` for a product without one. */
function answerWithManifest(
  response: ServerResponse,
  product: string,
  failure: ManifestFailure | undefined,
): void {
  if (failure === "unavailable") {
    response.writeHead(503).end();
    return;
  }
  if (product === "moved") {
    response.writeHead(302, { location: "/notes/.well-known/fundus-manifest" }).end();
    return;
  }
  const json = { "content-type": "application/json" };
  if (product === "garbled") {
    response.writeHead(200, json).end('{"slug": "garbled", "name":');
    return;
  }
  if (failure === "invalid") {
    response.writeHead(200, json).end(JSON.stringify({ slug: product }));
    return;
  }
  const manifest = stubManifests[product];
  if (manifest === undefined) {
    response.writeHead(404).end();
    return;
  }
  const other =
    failure === "earlier" || failure === "later" ? { requiredPlatformVersion: OTHER_PLATFORMS[failure] } : {};
  response.writeHead(200, json).end(JSON.stringify(Object.assign({}, manifest, other)));
}

/** Answers with a file of the sample module, `302` for `redirect.js`, `404` when there is none. */
async function answerWithModuleFile(response: ServerResponse, file: string): Promise<void> {
  if (file === "redirect.js") {
    response.writeHead(302, { location: "/modules/notes/mf-manifest.json" }).end();
    return;
  }
  const body = await readFile(join(process.env.MODULE_DIRECTORY ?? "", normalize(file))).catch(
    () => undefined,
  );
  if (body === undefined) {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, { "content-type": "text/html", "set-cookie": "stub=1", etag: '"stub"' }).end(body);
}

const tls = { cert: readFileSync(process.env.TLS_CERT ?? ""), key: readFileSync(process.env.TLS_KEY ?? "") };

createServer(tls, async (request, response) => {
  const [, product] = MANIFEST_PATTERN.exec(request.url ?? "") ?? [];
  if (product !== undefined) {
    record({ manifestRead: product });
    answerWithManifest(response, product, manifestFailures.get(product));
    return;
  }
  const [, documented] = OPENAPI_PATTERN.exec(request.url ?? "") ?? [];
  if (documented !== undefined) {
    response
      .writeHead(200, { "content-type": "application/json" })
      .end(
        JSON.stringify({ openapi: "3.1.0", paths: { [`/api/${documented}/v1/items/{id}`]: { get: {} } } }),
      );
    return;
  }
  if (request.url === "/.well-known/fundus-openapi/v1") {
    response.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify(FRONT_DOCUMENT));
    return;
  }
  const received = await readIncomingRequest(request);
  // A probe of the machine's ports asks for `/`, which no scenario uses.
  if (received.path === "/") {
    response.writeHead(404).end();
    return;
  }
  record({
    request: {
      method: received.method,
      path: received.path,
      headers: received.headers,
      body: received.body ?? "",
    },
  });
  const path = received.path.split("?")[0] ?? "";
  const replaced = moduleFiles.get(path);
  if (replaced !== undefined) {
    response.writeHead(200, { "content-type": "text/html", "content-length": Buffer.byteLength(replaced) });
    response.end(replaced);
    return;
  }
  const moduleFile = MODULE_FILE_PATTERN.exec(path)?.[1];
  if (moduleFile !== undefined) {
    await answerWithModuleFile(response, moduleFile);
    return;
  }
  response.once("close", () => {
    if (!response.writableEnded) record({ closedEarly: path });
  });
  if (path.endsWith("/broken")) {
    request.socket.destroy();
    return;
  }
  const failures = failuresByPath.get(path) ?? 0;
  if (failures > 0) {
    failuresByPath.set(path, failures - 1);
    response.writeHead(503).end();
    return;
  }
  const stream = STREAM_PATTERN.exec(path);
  if (stream?.[2] !== undefined) {
    await answerWithEventStream(stream[2], response, {
      contentType: stream[1] === "download" ? "application/octet-stream" : "text/event-stream",
    });
    return;
  }
  if (path.endsWith("/mcp")) {
    await forwardToMcpServer(received, response);
    return;
  }
  if (path.endsWith("/slow")) await sleep(SLOW_MS);
  if (response.destroyed) return;
  response
    .writeHead(path.endsWith("/teapot") ? 418 : 200, {
      "content-type": "application/json",
      "x-stub-product": path.split("/")[1] ?? "",
    })
    .end(JSON.stringify({ ok: true, path: received.path, body: received.body ?? "" }));
}).listen(Number(process.env.PORT));

createHttpServer(async (request, response) => {
  const chunks: Buffer[] = [];
  for await (const chunk of request) chunks.push(chunk as Buffer);
  const input = JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}") as Record<
    string,
    string | number | undefined
  >;
  if (request.url === "/fail-next") failuresByPath.set(String(input.path), Number(input.count));
  else if (request.url === "/fail-manifest") {
    if (input.failure === undefined) manifestFailures.delete(String(input.product));
    else manifestFailures.set(String(input.product), input.failure as ManifestFailure);
  } else if (request.url === "/serve-module-file") moduleFiles.set(String(input.path), String(input.body));
  else if (request.url === "/clear") {
    failuresByPath = new Map();
    manifestFailures = new Map();
    moduleFiles = new Map();
  } else {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(204).end();
}).listen(Number(process.env.CONTROL_PORT), () => console.error("listening"));
