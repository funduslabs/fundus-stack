import { createLogger, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import {
  createMtlsServerOptions,
  loadTlsIdentity,
  type IMtlsServerSettings,
} from "@fundusstack/server-sdk/mtls";
import packageJson from "../../package.json" with { type: "json" };
import type { IPlatformConfig } from "../interfaces/IPlatformConfig.ts";

/**
 * The options of the HTTPS server for `platform.http.tls`, or `undefined`
 * without it (plain HTTP). The server asks every client for a certificate
 * of the internal authority and uses renewed files without a restart. The
 * handshake does not refuse a client without one, so that the kubelet can
 * still probe the health checks; `peerCertificateMiddleware` refuses every
 * other request of such a client. Fails when the files cannot be read: a
 * platform configured for TLS never serves plain HTTP.
 *
 * @param config - The configuration of the platform, with its log level and `http.tls` files.
 * @returns The server options or `undefined`, or `invalid_config` when the TLS files cannot be read.
 */
export function serverTlsOptionsOf(
  config: IPlatformConfig,
): IResult<IMtlsServerSettings | undefined, IRequestError> {
  if (config.http.tls === undefined) return ok(undefined);
  const logger = createLogger({
    level: config.logLevel,
    service: { name: "service-platform", version: packageJson.version },
  });
  const identity = loadTlsIdentity({
    files: config.http.tls,
    onReloadFailure: (error) => logger.warn("tls files cannot be read again", { code: error.code }),
  });
  if (!identity.isOk) {
    return err({
      code: "invalid_config",
      detail: `platform.http.tls: ${identity.error.detail}`,
      cause: identity.error.cause,
    });
  }
  return ok(createMtlsServerOptions({ identity: identity.value, shouldRejectInHandshake: false }));
}
