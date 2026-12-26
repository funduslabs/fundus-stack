import { randomInt } from "node:crypto";
import { rmSync } from "node:fs";
import { join } from "node:path";
import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import { FIRST_PORT } from "../constants/FIRST_PORT.ts";
import { LAST_PORT } from "../constants/LAST_PORT.ts";
import type { IClaimedPorts } from "../interfaces/IClaimedPorts.ts";
import { portClaimsDirectory } from "../services/portClaimsDirectory.ts";

/**
 * The ports this process claimed, and the port it tries next, from a random
 * start so processes rarely meet. Created on the first claim, which also
 * releases every claim when the process exits.
 */
export const useClaimedPorts: IMemoized<IClaimedPorts> = memoize(() => {
  let next = randomInt(FIRST_PORT, LAST_PORT + 1);
  const ports: IClaimedPorts = {
    claimed: new Set<number>(),
    nextPort: () => {
      const port = next;
      next = port === LAST_PORT ? FIRST_PORT : port + 1;
      return port;
    },
  };
  process.once("exit", () => {
    for (const port of ports.claimed) rmSync(join(portClaimsDirectory(), String(port)), { force: true });
  });
  return ports;
});
