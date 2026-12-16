import { TLSSocket } from "node:tls";

/**
 * The common name of the client certificate of a connection, when one of
 * the trusted authorities issued it and it is valid now; `undefined` for
 * any other connection. Names whom an authority vouches for, such as
 * `service-gateway` of the internal authority.
 *
 * @param socket - The socket of the request, e.g. `request.socket` of `node:http`.
 * @returns The common name of the authorized peer.
 */
export function peerCommonNameOf(socket: unknown): string | undefined {
  if (!(socket instanceof TLSSocket) || !socket.authorized) return undefined;
  const commonName: unknown = socket.getPeerCertificate().subject?.CN;
  return typeof commonName === "string" ? commonName : undefined;
}
