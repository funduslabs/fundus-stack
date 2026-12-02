import { readFile } from "node:fs/promises";
import { createServer, type ServerResponse } from "node:http";
import { join, normalize } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { answerWithEventStream } from "./answerWithEventStream.ts";
import { closeServer } from "./closeServer.ts";
import type { ProductRequest } from "./interfaces/ProductRequest.ts";
import type { StubProduct } from "./interfaces/StubProduct.ts";
import type { StubProductInput } from "./interfaces/StubProductInput.ts";
import { listen } from "./listen.ts";
import { readIncomingRequest } from "./readIncomingRequest.ts";
import { stubManifests } from "./stubManifests.ts";
import { verifyPlatformJwt } from "./verifyPlatformJwt.ts";

/** Matches `Authorization: Bearer <token>`. */
const BEARER_PATTERN = /^Bearer\s+(\S+)$/i;

/** `/<product>/fundus-manifest.json`. */
const MANIFEST_PATTERN = /^\/([a-z-]+)\/fundus-manifest\.json$/;

/** `/…/stream/<kind>`: an answer of server-sent events. */
const STREAM_PATTERN = /\/stream\/(long|idle|silent|endless)$/;

/** `/notes/module/1.4.0/<path>`: a file of the sample remote. */
const MODULE_FILE_PATTERN = /^\/notes\/module\/1\.4\.0\/([^?]+)/;

/** How long `/…/slow` takes, longer than the test's `durations.proxyTimeout`. */
const SLOW_MS = 3000;

/**
 * Starts the stub product: an HTTP server on 127.0.0.1 that plays every
 * test product under its slug. It serves their manifests
 * (`/<product>/fundus-manifest.json`, not recorded; `moved`'s as a
 * redirect to the one of `notes`, `garbled`'s as malformed JSON) and answers every
 * other request with `200 {"ok":true,…}` (`…/teapot` with `418`, `…/slow`
 * after 3 s, `…/broken` by closing the connection, `…/stream/<kind>`
 * with server-sent events, see `answerWithEventStream`,
 * a path set to fail with `503` as often as set), records it and,
 * when it carries a bearer token, verifies it as a platform JWT against
 * the service's JWKS. It also records the answers the platform closed
 * before they ended. Below `/notes/module/1.4.0/` it serves the build of
 * the sample remote (`moduleDirectory`), recorded too, as `text/html` so
 * the platform must set the media type itself; `redirect.js` there
 * answers with a redirect and a missing file with `404`.
 */
export async function startStubProduct(input: StubProductInput): Promise<StubProduct> {
  let recorded: ProductRequest[] = [];
  let closedEarly: string[] = [];
  let failuresByPath = new Map<string, number>();
  const server = createServer(async (request, response) => {
    if (request.url === "/moved/fundus-manifest.json") {
      response.writeHead(302, { location: "/notes/fundus-manifest.json" }).end();
      return;
    }
    if (request.url === "/garbled/fundus-manifest.json") {
      response.writeHead(200, { "content-type": "application/json" }).end('{"manifestVersion": 1, "id":');
      return;
    }
    const manifest = stubManifests[MANIFEST_PATTERN.exec(request.url ?? "")?.[1] ?? ""];
    if (manifest !== undefined) {
      response.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify(manifest));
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
    const stream = STREAM_PATTERN.exec(path)?.[1];
    if (stream !== undefined) {
      await answerWithEventStream(stream, response);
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
  const url = await listen(server);
  return {
    url,
    requests: () => recorded,
    closedEarly: () => closedEarly,
    failNext: (path, count) => {
      failuresByPath.set(path, count);
    },
    clear: () => {
      recorded = [];
      closedEarly = [];
      failuresByPath = new Map();
    },
    stop: () => closeServer(server),
  };
}

/** Answers with a file of the sample remote, `302` for `redirect.js`, `404` when there is none. */
async function answerWithModuleFile(
  response: ServerResponse,
  directory: string,
  file: string,
): Promise<void> {
  if (file === "redirect.js") {
    response.writeHead(302, { location: "/notes/module/1.4.0/mf-manifest.json" }).end();
    return;
  }
  const body = await readFile(join(directory, normalize(file))).catch(() => undefined);
  if (body === undefined) {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, { "content-type": "text/html", "set-cookie": "stub=1", etag: '"stub"' }).end(body);
}
