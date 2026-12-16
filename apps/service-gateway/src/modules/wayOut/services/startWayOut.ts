import { err, type IError, type IResult, ok } from "@fundusstack/core";
import { createMtlsServerOptions, loadTlsIdentity, type IMtlsServerOptions } from "@fundusstack/mtls";
import type { ProtectedAddressGuard } from "@fundusstack/server";
import http from "node:http";
import https from "node:https";
import { toNodeHandler } from "nitro/h3";
import type { GatewayConfig } from "../../../config/interfaces/GatewayConfig.ts";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import { createWayOutApp } from "./createWayOutApp.ts";

/**
 * Starts the way out on a port of its own, when `gateway.wayOut` is set.
 * With `gateway.tls` it serves mutual TLS only, so a caller needs a
 * certificate of the internal authority besides its JWT. A port it cannot
 * listen on ends the process, as a taken public port does.
 *
 * @param application - The application.
 * @param guard - The address guard of `createWayOutGuard`, which the gateway shares with its tenant transport.
 * @returns How to stop it, or `invalid_config`.
 */
export function startWayOut(
  application: ApplicationContext,
  guard: ProtectedAddressGuard | undefined,
): IResult<{ readonly close: () => void }, IError<"invalid_config">> {
  const { config, logger } = application;
  if (config.wayOut === undefined || guard === undefined) return ok({ close: () => undefined });
  const tls = serverTlsOf(application);
  if (!tls.isOk) return tls;
  const handler = toNodeHandler(createWayOutApp({ application, guard }));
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
  readonly config: GatewayConfig;
  readonly logger: ApplicationContext["logger"];
}): IResult<IMtlsServerOptions | undefined, IError<"invalid_config">> {
  if (input.config.tls === undefined) return ok(undefined);
  const identity = loadTlsIdentity({
    files: input.config.tls,
    onReloadFailure: (error) => input.logger.warn("tls files cannot be read again", { code: error.code }),
  });
  const options = identity.isOk ? createMtlsServerOptions({ identity: identity.value }) : undefined;
  if (options !== undefined) return ok(options);
  return err({ code: "invalid_config", detail: "gateway.tls: no mutual TLS server for the way out." });
}
