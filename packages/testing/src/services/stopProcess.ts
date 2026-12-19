import type { ChildProcess } from "node:child_process";
import { once } from "node:events";

/** How long the process may take to exit after `SIGTERM`, in milliseconds. */
const STOP_TIMEOUT_MS = 10_000;

/**
 * Stops a process with `SIGTERM`, so the service shuts down cleanly and
 * writes its V8 coverage, and kills it when it does not exit in time.
 *
 * @param child - The service's process; one that has already exited is left alone.
 */
export async function stopProcess(child: ChildProcess): Promise<void> {
  if (child.exitCode !== null || child.signalCode !== null) return;
  const exited = once(child, "exit");
  child.kill("SIGTERM");
  const timer = setTimeout(() => child.kill("SIGKILL"), STOP_TIMEOUT_MS);
  await exited;
  clearTimeout(timer);
}
