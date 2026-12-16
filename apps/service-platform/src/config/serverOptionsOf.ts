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
export function serverOptionsOf(): { readonly node?: object } {
  const tls = serverTlsOptionsOf(loadPlatformConfig());
  return tls === undefined ? {} : { node: { ...tls, ca: [...tls.ca] } };
}
