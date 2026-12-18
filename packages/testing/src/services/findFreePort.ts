import { linkSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { join } from "node:path";
import { attemptSync } from "@fundusstack/core";
import { useClaimedPorts } from "../clients/useClaimedPorts.ts";
import { FIRST_PORT } from "../constants/FIRST_PORT.ts";
import { LAST_PORT } from "../constants/LAST_PORT.ts";
import { portClaimsDirectory } from "./portClaimsDirectory.ts";

/**
 * A port on which nothing listens, for a server the caller starts. No other
 * call, in this process or another one on this machine, returns it while
 * this process runs, and the operating system does not hand it to anything
 * else in between, so the caller can still bind it later.
 *
 * @returns The port.
 */
export async function findFreePort(): Promise<number> {
  mkdirSync(portClaimsDirectory(), { recursive: true });
  for (let tried = 0; tried <= LAST_PORT - FIRST_PORT; tried += 1) {
    const ports = useClaimedPorts();
    const port = ports.next;
    ports.next = port === LAST_PORT ? FIRST_PORT : port + 1;
    // A claimed port on which something else listens stays claimed, so it is not tried again.
    if (claim(port) && (await isBindable(port))) return port;
  }
  throw new Error(`No free port from ${FIRST_PORT} to ${LAST_PORT}.`);
}

/** Claims a port for this process, unless a running process holds it. */
function claim(port: number): boolean {
  const file = join(portClaimsDirectory(), String(port));
  if (create(file)) return remember(port);
  if (isHeld(ownerOf(file))) return false;
  // The claim of a process that ended without releasing it. Moving it is atomic, so only one process takes it over.
  const moved = `${file}.${process.pid}`;
  if (!attemptSync(() => renameSync(file, moved)).isOk) return false;
  if (isHeld(ownerOf(moved))) {
    // A running process claimed it after it was read: its claim goes back, unless the port was claimed again.
    attemptSync(() => linkSync(moved, file));
    rmSync(moved, { force: true });
    return false;
  }
  rmSync(moved, { force: true });
  return create(file) && remember(port);
}

/** Creates the claim file with this process's id; `false` when it exists. */
function create(file: string): boolean {
  return attemptSync(() => writeFileSync(file, String(process.pid), { flag: "wx" })).isOk;
}

/** Records a claimed port, to release it at exit. */
function remember(port: number): true {
  useClaimedPorts().claimed.add(port);
  return true;
}

/** The id of the process in a claim file; `undefined` while it is written or when it cannot be read. */
function ownerOf(file: string): number | undefined {
  const read = attemptSync(() => readFileSync(file, "utf8"));
  const pid = read.isOk ? Number.parseInt(read.value, 10) : Number.NaN;
  return Number.isInteger(pid) && pid > 0 ? pid : undefined;
}

/**
 * Whether a claim is held: by a running process, or by one that is still
 * writing it. Another user's process cannot be signalled, but it runs.
 */
function isHeld(pid: number | undefined): boolean {
  if (pid === undefined) return true;
  const signalled = attemptSync(() => process.kill(pid, 0));
  return signalled.isOk || (signalled.error as { readonly code?: string }).code === "EPERM";
}

/** Whether a server can listen on the port on every address. */
function isBindable(port: number): Promise<boolean> {
  const server = createServer();
  return new Promise((resolve) => {
    server.once("error", () => resolve(false));
    server.listen(port, () => server.close(() => resolve(true)));
  });
}
