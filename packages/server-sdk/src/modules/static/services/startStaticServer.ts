import { createReadStream } from "node:fs";
import { createServer as createHttpServer, type IncomingMessage, type ServerResponse } from "node:http";
import { createServer as createHttpsServer } from "node:https";
import { err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { createMtlsServerOptions } from "../../mtls/services/createMtlsServerOptions.ts";
import { isAuthorizedPeer } from "../../mtls/services/isAuthorizedPeer.ts";
import { loadTlsIdentity } from "../../mtls/services/loadTlsIdentity.ts";
import { answerOf } from "./answerOf.ts";
import type { IStartStaticServerArgs } from "../interfaces/IStartStaticServerArgs.ts";
import type { IStaticServer } from "../interfaces/IStaticServer.ts";
import type { IStaticServerConfig } from "../interfaces/IStaticServerConfig.ts";

/** The health checks, answered to every client, the kubelet without a certificate included. */
const HEALTH_PATHS: readonly string[] = ["/health/live", "/health/ready"] as const;

/**
 * Starts a server of the static files of a build (`answerOf`). With `tls`
 * it serves only HTTPS with the certificate of the internal authority,
 * follows renewed files without a restart and answers `403` to every client
 * without a certificate of that authority, but the health checks
 * (`/health/live`, `/health/ready`), which the kubelet probes without one.
 * Without `tls` it serves plain HTTP, for development.
 *
 * @param args - The configuration and the logger.
 * @returns The running server, or `invalid_config` when the TLS files cannot be read.
 */
export async function startStaticServer(
  args: IStartStaticServerArgs,
): Promise<IResult<IStaticServer, IError<"invalid_config">>> {
  const { config, logger } = args;
  const handler = (request: IncomingMessage, response: ServerResponse): void => {
    void answer(config, request, response);
  };
  let server = createHttpServer(handler);
  if (config.tls !== undefined) {
    const identity = loadTlsIdentity({
      files: config.tls,
      onReloadFailure: (error) => logger.warn("tls files cannot be read again", { code: error.code }),
    });
    if (!identity.isOk) return err({ code: "invalid_config", detail: `tls: ${identity.error.detail}` });
    const options = createMtlsServerOptions({ identity: identity.value, shouldRejectInHandshake: false });
    if (options === undefined) return err({ code: "invalid_config", detail: "tls: no server options." });
    server = createHttpsServer({ ...options, ca: [...options.ca] }, handler);
  }
  await new Promise<void>((resolve) => server.listen(config.port, config.host, resolve));
  const bound = server.address();
  if (bound === null || typeof bound === "string") {
    server.close();
    return err({ code: "invalid_config", detail: "the server is bound to no TCP port." });
  }
  const { address, port } = bound;
  const host = address.includes(":") ? `[${address}]` : address;
  return ok({
    url: `${config.tls === undefined ? "http" : "https"}://${host}:${port}`,
    close: () =>
      new Promise((resolve) => {
        server.close(() => resolve());
        server.closeAllConnections();
      }),
  });
}

/** Answers one request: a health check, `403` without a client certificate over TLS, else a file. */
async function answer(
  config: IStaticServerConfig,
  request: IncomingMessage,
  response: ServerResponse,
): Promise<void> {
  const path = (request.url ?? "/").split("?")[0] ?? "/";
  if (HEALTH_PATHS.includes(path)) {
    response.writeHead(200, { "content-type": "application/json" }).end('{"status":"ok"}');
    return;
  }
  if (config.tls !== undefined && !isAuthorizedPeer(request.socket)) {
    response.writeHead(403, { "x-content-type-options": "nosniff" }).end();
    return;
  }
  const header = request.headers["if-none-match"];
  const answered = await answerOf(config, { method: request.method ?? "GET", path, ifNoneMatch: header });
  response.writeHead(answered.status, answered.headers);
  if (answered.file === undefined || request.method === "HEAD") {
    response.end();
    return;
  }
  createReadStream(answered.file)
    .once("error", (error) => response.destroy(error))
    .pipe(response);
}
