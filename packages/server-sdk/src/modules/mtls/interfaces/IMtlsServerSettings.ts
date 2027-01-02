import type { SecureContext } from "node:tls";

/**
 * Options of a Node.js HTTPS or HTTP/2 server for mutual TLS, as
 * `createMtlsServerOptions` makes them: the server's certificate, the
 * authority of its clients and the request for a client certificate.
 */
export interface IMtlsServerSettings {
  /** The server's certificate at start, as PEM. */
  readonly cert: string;
  /** Its private key at start, as PEM. */
  readonly key: string;
  /** The authorities whose client certificates are trusted, at start. */
  readonly ca: readonly string[];
  /** Always asks the client for a certificate. */
  readonly requestCert: true; // oxlint-disable-line fundus/names -- a Node.js TLS option (§ 7.6 (3))
  /** Whether a client without a trusted certificate is refused in the handshake already. */
  readonly rejectUnauthorized: boolean; // oxlint-disable-line fundus/names -- a Node.js TLS option (§ 7.6 (3))
  /** The oldest TLS version accepted. */
  readonly minVersion: "TLSv1.2";
  /** Sends every write at once. Node.js does so by itself for HTTP and HTTPS servers, not for HTTP/2 ones. */
  readonly noDelay: true; // oxlint-disable-line fundus/names -- a Node.js server option (§ 7.6 (3))
  /** Gives every connection that names a server the secure context of the current files. */
  readonly SNICallback: (
    serverName: string,
    callback: (error: Error | null, context?: SecureContext) => void,
  ) => void;
}
