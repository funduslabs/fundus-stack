import type { Server } from "node:net";

/**
 * The TCP port a server listens on.
 *
 * @param server - A server listening on a host and port, not on a pipe.
 * @returns The port; `0` for a server that listens on no TCP port.
 */
export function listeningPortOf(server: Server): number {
  // Listening on a host and port, the address is an AddressInfo, never a pipe name.
  const address = server.address();
  return typeof address === "object" && address !== null ? address.port : 0;
}
