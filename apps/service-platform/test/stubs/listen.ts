import type { Server } from "node:http";
import type { AddressInfo } from "node:net";

/**
 * Starts a stub server on a free port of 127.0.0.1 and returns its base URL.
 */
export async function listen(server: Server): Promise<string> {
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address() as AddressInfo;
  return `http://127.0.0.1:${port}`;
}
