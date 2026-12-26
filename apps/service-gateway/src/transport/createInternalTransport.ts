import type { ILogger } from "@fundusstack/platform-sdk/core";
import {
  createMtlsAgent,
  createMtlsFetch,
  loadTlsIdentity,
  type ITlsFiles,
} from "@fundusstack/server-sdk/mtls";
import type { IInternalTransport } from "./interfaces/IInternalTransport.ts";

/**
 * The transport of the gateway to the services of the installation. With
 * `gateway.tls` every connection presents the gateway's certificate and
 * accepts only a server certificate of the internal authority, and a
 * plain `http:` address is refused: there is no fallback to plain HTTP.
 * Renewed files are used for new connections without a restart. Fails at
 * start when the files cannot be read.
 *
 * @param input - The TLS files of `gateway.tls`, if any, and the logger for files that cannot be read again.
 * @returns The transport, mutual TLS with `gateway.tls` and plain `fetch` without it.
 */
export function createInternalTransport(input: {
  readonly tls: ITlsFiles | undefined;
  readonly logger: ILogger;
}): IInternalTransport {
  if (input.tls === undefined) {
    return { isMutual: false, agent: () => undefined, fetch: (url, init) => fetch(url, init) };
  }
  const identity = loadTlsIdentity({
    files: input.tls,
    onReloadFailure: (error) => input.logger.warn("tls files cannot be read again", { code: error.code }),
  });
  if (!identity.isOk)
    throw new Error(`gateway.tls: ${identity.error.detail}`, { cause: identity.error.cause });
  const agent = createMtlsAgent(identity.value);
  const mtlsFetch = createMtlsFetch(identity.value);
  if (agent === undefined || mtlsFetch === undefined) throw new Error("gateway.tls: no mutual TLS client.");
  return { isMutual: true, agent: agent.current, fetch: mtlsFetch.fetch };
}
