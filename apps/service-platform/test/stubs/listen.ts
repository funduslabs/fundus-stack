import type { Server } from "node:http";
import type { AddressInfo } from "node:net";

/**
 * Starts a stub server on a free port of an address, 127.0.0.1 when absent,
 * and returns its base URL.
 */
export async function listen(server: Server, address = "127.0.0.1"): Promise<string> {
  await new Promise<void>((resolve) => server.listen(0, address, resolve));
  const { port } = server.address() as AddressInfo;
  return `http://${address}:${port}`;
}
