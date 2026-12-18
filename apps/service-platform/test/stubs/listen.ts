import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { privateAddressOfHost } from "../support/wayOut/privateAddressOfHost.ts";

/**
 * Starts a stub server on a free port of an address and returns its base
 * URL. Without an address it listens on the private address of this
 * machine, which the services' containers reach.
 */
export async function listen(server: Server, address = privateAddressOfHost()): Promise<string> {
  await new Promise<void>((resolve) => server.listen(0, address, resolve));
  const { port } = server.address() as AddressInfo;
  return `http://${address}:${port}`;
}
