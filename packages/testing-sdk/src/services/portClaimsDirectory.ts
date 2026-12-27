import { tmpdir } from "node:os";
import { join } from "node:path";

/**
 * Where the processes on this machine claim ports: one file per port,
 * holding the id of the process.
 *
 * @returns The directory.
 */
export function portClaimsDirectory(): string {
  return join(tmpdir(), "fundus-test-ports");
}
