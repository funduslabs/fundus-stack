import { readFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import type { AddressInfo } from "node:net";
import type { ServerResponse } from "node:http";
import { createServer } from "node:https";
import { join, normalize } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { FORWARD_TIMEOUT_MS } from "../support/service/startGateway.ts";
import { privateAddressOfHost } from "../support/wayOut/privateAddressOfHost.ts";
import { answerAsMcpServer } from "./answerAsMcpServer.ts";
import { answerWithEventStream } from "./answerWithEventStream.ts";
import { closeServer } from "./closeServer.ts";
import type { ManifestFailure } from "./interfaces/ManifestFailure.ts";
import type { ProductRequest } from "./interfaces/ProductRequest.ts";
import type { StubProduct } from "./interfaces/StubProduct.ts";
import type { StubProductInput } from "./interfaces/StubProductInput.ts";
import { readIncomingRequest } from "./readIncomingRequest.ts";
import { stubManifests } from "./stubManifests.ts";
import { verifyPlatformJwt } from "./verifyPlatformJwt.ts";

/** Matches `Authorization: Bearer <token>`. */
const BEARER_PATTERN = /^Bearer\s+(\S+)$/i;

/** `/<product>/.well-known/fundus-manifest`. */
const MANIFEST_PATTERN = /^\/([a-z-]+)\/\.well-known\/fundus-manifest$/;

/** `/<product>/.well-known/fundus-openapi/v1`. */
const OPENAPI_PATTERN = /^\/([a-z-]+)\/\.well-known\/fundus-openapi\/v1$/;

/** `/…/stream/<kind>`: an answer of server-sent events; `/…/download/<kind>`: the same bytes as a plain stream. */
const STREAM_PATTERN = /\/(stream|download)\/(long|idle|silent|dead|endless)$/;

/** `/modules/notes/<path>`: a file of the sample module, at the module address of `notes`. */
const MODULE_FILE_PATTERN = /^\/modules\/notes\/([^?]+)/;

/** How long `/…/slow` takes, longer than the gateway's `durations.forwardTimeout` in the tests. */
const SLOW_MS = FORWARD_TIMEOUT_MS + 1000;

/**
 * Starts the stub product: an HTTPS server on 127.0.0.1 with a server
 * certificate of the run's internal authority for `localhost`, so that the
 * platform and the gateway reach it over mutual TLS, that plays every
 * test product under its slug. It serves their manifests
 * (`/<product>/.well-known/fundus-manifest`, not recorded; `moved`'s as a redirect to the one of `notes`, `garbled`'s
 * as malformed JSON; failing as `failManifest` says) and their OpenAPI documents
 * (`/<product>/.well-known/fundus-openapi/v1`, not recorded: one path, `/api/<product>/v1/items/{id}`), and answers every
 * other request with `200 {"ok":true,…}` (`…/teapot` with `418`, `…/slow`
 * after the gateway's forward timeout, `…/broken` by closing the
 * connection, `…/stream/<kind>` with server-sent events and `…/download/<kind>`
 * with the same bytes as `application/octet-stream`, see
 * `answerWithEventStream`, `…/mcp` like an MCP server, see
 * `answerAsMcpServer`,
 * a path set to fail with `503` as often as set), records it and,
 * when it carries a bearer token, verifies it as a platform JWT against
 * the service's JWKS. It also records the answers the platform closed
 * before they ended. Below `/modules/notes/` it serves the build of
 * the sample module (`moduleDirectory`), recorded too, as `text/html` so
 * the platform must set the media type itself; `redirect.js` there
 * answers with a redirect and a missing file with `404`. A file set with
 * `serveModuleFile` is answered with its text instead, below any path, until
 * the next `clear`: a new build of a module.
 */
export async function startStubProduct(input: StubProductInput): Promise<StubProduct> {
  let recorded: ProductRequest[] = [];
  let closedEarly: string[] = [];
  let failuresByPath = new Map<string, number>();
  let manifestFailures = new Map<string, ManifestFailure>();
  const manifestReads = new Map<string, number>();
  let moduleFiles = new Map<string, string>();
  const tls = { cert: readFileSync(input.tls.certificateFile), key: readFileSync(input.tls.privateKeyFile) };
  const server = createServer(tls, async (request, response) => {
    const [, product] = MANIFEST_PATTERN.exec(request.url ?? "") ?? [];
    if (product !== undefined) {
      manifestReads.set(product, (manifestReads.get(product) ?? 0) + 1);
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
    const received = await readIncomingRequest(request);
    const token = BEARER_PATTERN.exec(received.headers.authorization ?? "")?.[1];
    recorded.push({
      method: received.method,
      path: received.path,
      headers: received.headers,
      body: received.body ?? "",
      ...(token === undefined
        ? {}
        : {
            bearer: token,
            token: await verifyPlatformJwt({
              token,
              product: received.path.split("/")[1] ?? "",
              servicePort: input.servicePort,
            }),
          }),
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
      await answerWithModuleFile(response, input.moduleDirectory, moduleFile);
      return;
    }
    response.once("close", () => {
      if (!response.writableEnded) closedEarly.push(path);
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
      await answerAsMcpServer(received, response);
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
  });
  // On the private address of this machine, which the platform's container reaches and its certificate names.
  const address = privateAddressOfHost();
  await new Promise<void>((resolve) => server.listen(0, address, resolve));
  const url = `https://${address}:${(server.address() as AddressInfo).port}`;
  return {
    url,
    requests: () => recorded,
    closedEarly: () => closedEarly,
    failNext: (path, count) => {
      failuresByPath.set(path, count);
    },
    failManifest: (product, failure) => {
      if (failure === undefined) manifestFailures.delete(product);
      else manifestFailures.set(product, failure);
    },
    manifestReads: (product) => manifestReads.get(product) ?? 0,
    serveModuleFile: (path, body) => {
      moduleFiles.set(path, body);
    },
    clear: () => {
      moduleFiles = new Map();
      manifestFailures = new Map();
      recorded = [];
      closedEarly = [];
      failuresByPath = new Map();
    },
    stop: () => closeServer(server),
  };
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
  response.writeHead(200, json).end(JSON.stringify(manifest));
}

/** Answers with a file of the sample module, `302` for `redirect.js`, `404` when there is none. */
async function answerWithModuleFile(
  response: ServerResponse,
  directory: string,
  file: string,
): Promise<void> {
  if (file === "redirect.js") {
    response.writeHead(302, { location: "/modules/notes/mf-manifest.json" }).end();
    return;
  }
  const body = await readFile(join(directory, normalize(file))).catch(() => undefined);
  if (body === undefined) {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, { "content-type": "text/html", "set-cookie": "stub=1", etag: '"stub"' }).end(body);
}
