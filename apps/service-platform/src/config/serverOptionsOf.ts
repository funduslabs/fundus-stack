import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { loadPlatformConfig } from "./loadPlatformConfig.ts";
import { serverTlsOptionsOf } from "./serverTlsOptionsOf.ts";

/**
 * The options of Nitro's HTTP server (`nitro.config.ts` hands them over as
 * the options of its server entry): with `platform.http.tls` the `node`
 * options of an HTTPS server that asks for a client certificate of the
 * internal authority, without it none, which is plain HTTP.
 *
 * @returns The options.
 */
export function serverOptionsOf(): IResult<{ readonly node?: object }, IRequestError> {
  const config = loadPlatformConfig();
  if (!config.isOk) return config;
  const tls = serverTlsOptionsOf(config.value);
  if (!tls.isOk) return tls;
  return ok(tls.value === undefined ? {} : { node: { ...tls.value, ca: [...tls.value.ca] } });
}
