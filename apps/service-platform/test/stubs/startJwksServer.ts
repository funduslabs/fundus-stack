import { createServer } from "node:http";
import type { JWK } from "jose";
import type { JwksServer } from "../support/interfaces/JwksServer.ts";
import { listen } from "./listen.ts";

/** Starts a server on 127.0.0.1 that answers every request with the JWKS of the keys. */
export async function startJwksServer(keys: readonly JWK[]): Promise<JwksServer> {
  const server = createServer((_request, response) => {
    response.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify({ keys }));
  });
  return { url: `${await listen(server)}/jwks`, server };
}
