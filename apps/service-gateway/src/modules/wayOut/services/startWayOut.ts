import { err, type IError, type IResult, type ILogger, ok } from "@fundusstack/platform-sdk/core";
import {
  createMtlsServerOptions,
  loadTlsIdentity,
  type IMtlsServerSettings,
} from "@fundusstack/server-sdk/mtls";
import http from "node:http";
import https from "node:https";
import { toNodeHandler } from "nitro/h3";
import type { IGatewayConfig } from "../../../config/interfaces/IGatewayConfig.ts";
import type { IWayOutGuards } from "../../../transport/interfaces/IWayOutGuards.ts";
import { createWayOutApp } from "./createWayOutApp.ts";
import { useGatewayConfig } from "../../../clients/useGatewayConfig.ts";
import { useLogger } from "../../../clients/useLogger.ts";

/**
 * Starts the way out on a port of its own (`gateway.wayOut`). With `gateway.tls` it serves mutual TLS only, so a caller needs a
 * certificate of the internal authority besides its JWT. A port it cannot
 * listen on ends the process, as a taken public port does.
 *
 * @param guards - The address guards; the standard one the gateway shares with its tenant transport.
 * @returns How to stop it, or `invalid_config`.
 */
export function startWayOut(
  guards: IWayOutGuards,
): IResult<{ readonly close: () => void }, IError<"invalid_config">> {
  const config = useGatewayConfig();
  const logger = useLogger();
  const tls = serverTlsOf({ config, logger });
  if (!tls.isOk) return tls;
  const handler = toNodeHandler(createWayOutApp({ guards }));
  const server =
    tls.value === undefined
      ? http.createServer(handler)
      : https.createServer({ ...tls.value, ca: [...tls.value.ca] }, handler);
  server.on("error", (error) => {
    logger.error("way out cannot listen", { error });
    // As Nitro does for the public port: whatever holds the port would get the calls and the JWTs of the services.
    if (!server.listening) process.exit(1);
  });
  server.listen({ port: config.wayOut.port, host: config.wayOut.host }, () => logger.info("way out started"));
  return ok({
    close: () => {
      server.close();
      server.closeAllConnections();
    },
  });
}

/** The options of mutual TLS with the gateway's certificate, `undefined` without `gateway.tls`. */
function serverTlsOf(input: {
  readonly config: IGatewayConfig;
  readonly logger: ILogger;
}): IResult<IMtlsServerSettings | undefined, IError<"invalid_config">> {
  if (input.config.tls === undefined) return ok(undefined);
  const identity = loadTlsIdentity({
    files: input.config.tls,
    onReloadFailure: (error) => input.logger.warn("tls files cannot be read again", { code: error.code }),
  });
  const options = identity.isOk ? createMtlsServerOptions({ identity: identity.value }) : undefined;
  if (options !== undefined) return ok(options);
  return err({ code: "invalid_config", detail: "gateway.tls: no mutual TLS server for the way out." });
}
