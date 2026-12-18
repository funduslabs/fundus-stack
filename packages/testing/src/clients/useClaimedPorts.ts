import { randomInt } from "node:crypto";
import { rmSync } from "node:fs";
import { join } from "node:path";
import { type IMemoized, memoize } from "@fundusstack/core";
import { FIRST_PORT } from "../constants/FIRST_PORT.ts";
import { LAST_PORT } from "../constants/LAST_PORT.ts";
import type { ClaimedPorts } from "../interfaces/ClaimedPorts.ts";
import { portClaimsDirectory } from "../services/portClaimsDirectory.ts";

/**
 * The ports this process claimed, and the port it tries next, from a random
 * start so processes rarely meet. Created on the first claim, which also
 * releases every claim when the process exits.
 */
export const useClaimedPorts: IMemoized<ClaimedPorts> = memoize(() => {
  const ports: ClaimedPorts = { claimed: new Set<number>(), next: randomInt(FIRST_PORT, LAST_PORT + 1) };
  process.once("exit", () => {
    for (const port of ports.claimed) rmSync(join(portClaimsDirectory(), String(port)), { force: true });
  });
  return ports;
});
