import { createServer } from "node:http";
import { setTimeout as sleep } from "node:timers/promises";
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

/** How long `/…/slow` takes, longer than the test's `durations.proxyTimeout`. */
const SLOW_MS = 3000;

/**
 * Starts the stub product: an HTTP server on 127.0.0.1 that plays every
 * test product under its slug. It serves their manifests
 * (`/<product>/fundus-manifest.json`, not recorded) and answers every
 * other request with `200 {"ok":true,…}` (`…/teapot` with `418`, `…/slow`
 * after 3 s, `…/broken` by closing the connection), records it and, when
 * it carries a bearer token, verifies it as a platform JWT against the
 * service's JWKS.
 */
export async function startStubProduct(input: StubProductInput): Promise<StubProduct> {
  let recorded: ProductRequest[] = [];
  const server = createServer(async (request, response) => {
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
    if (path.endsWith("/broken")) {
      request.socket.destroy();
      return;
    }
    if (path.endsWith("/slow")) await sleep(SLOW_MS);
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
    clear: () => {
      recorded = [];
    },
    stop: () => closeServer(server),
  };
}
