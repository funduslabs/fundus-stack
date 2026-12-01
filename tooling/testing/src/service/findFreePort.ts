import { createServer } from "node:net";
import type { AddressInfo } from "node:net";

/**
 * Asks the operating system for a free port on 127.0.0.1.
 */
export async function findFreePort(): Promise<number> {
  const server = createServer();
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address() as AddressInfo;
  await new Promise<void>((resolve) => server.close(() => resolve()));
  return port;
}
