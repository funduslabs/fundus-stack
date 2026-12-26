import { err, type IResult, type ILogger, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import {
  createMtlsFetch,
  loadTlsIdentity,
  type IMtlsFetch,
  type ITlsFiles,
} from "@fundusstack/server-sdk/mtls";

/**
 * The `fetch` of calls to the products of the installation (manifests,
 * module files). With `platform.http.tls` it is a `fetch` over mutual TLS
 * with the platform's certificate, which trusts only the internal authority
 * and refuses every `http:` address; without it, the global `fetch`. Fails
 * at start when the TLS files cannot be read: there is no fallback to plain
 * HTTP.
 *
 * @param input - The TLS files of `platform.http.tls`, if any, and the logger of reload failures.
 * @returns The `fetch` with its `close`, or `invalid_config` when the TLS files cannot be read.
 */
export function createInternalFetch(input: {
  readonly tls: ITlsFiles | undefined;
  readonly logger: ILogger;
}): IResult<IMtlsFetch, IRequestError> {
  if (input.tls === undefined) return ok({ fetch: (url, init) => fetch(url, init), close: async () => {} });
  const identity = loadTlsIdentity({
    files: input.tls,
    onReloadFailure: (error) => input.logger.warn("tls files cannot be read again", { code: error.code }),
  });
  if (!identity.isOk) {
    return err({
      code: "invalid_config",
      detail: `platform.http.tls: ${identity.error.detail}`,
      cause: identity.error.cause,
    });
  }
  const internalFetch = createMtlsFetch(identity.value);
  if (internalFetch === undefined) {
    return err({ code: "invalid_config", detail: "platform.http.tls: no fetch over mutual TLS." });
  }
  return ok(internalFetch);
}
