import { createServer } from "node:http";
import { closeServer } from "./closeServer.ts";
import type { ProductRequest } from "./interfaces/ProductRequest.ts";
import type { StubProduct } from "./interfaces/StubProduct.ts";
import type { StubProductInput } from "./interfaces/StubProductInput.ts";
import { listen } from "./listen.ts";
import { readIncomingRequest } from "./readIncomingRequest.ts";
import { verifyPlatformJwt } from "./verifyPlatformJwt.ts";

/** Matches `Authorization: Bearer <token>`. */
const BEARER_PATTERN = /^Bearer\s+(\S+)$/i;

/**
 * Starts the stub product: an HTTP server on 127.0.0.1 that answers every
 * request with `200 {"ok":true}`, records it and, when it carries a bearer
 * token, verifies it as a platform JWT against the service's JWKS.
 */
export async function startStubProduct(input: StubProductInput): Promise<StubProduct> {
  let recorded: ProductRequest[] = [];
  const server = createServer(async (request, response) => {
    const received = await readIncomingRequest(request);
    const token = BEARER_PATTERN.exec(received.headers.authorization ?? "")?.[1];
    recorded.push({
      method: received.method,
      path: received.path,
      headers: received.headers,
      body: received.body ?? "",
      ...(token === undefined
        ? {}
        : { token: await verifyPlatformJwt({ token, servicePort: input.servicePort }) }),
    });
    response.writeHead(200, { "content-type": "application/json" }).end('{"ok":true}');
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
