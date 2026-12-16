import { TLSSocket } from "node:tls";

/**
 * Whether the peer of a connection presented a client certificate that
 * one of the trusted authorities issued and that is valid now. `false` for
 * a connection without TLS, without a certificate or with any other one.
 *
 * @param socket - The socket of the request, e.g. `request.socket` of `node:http`.
 * @returns Whether the peer is authorized.
 */
export function isAuthorizedPeer(socket: unknown): boolean {
  return socket instanceof TLSSocket && socket.authorized;
}
