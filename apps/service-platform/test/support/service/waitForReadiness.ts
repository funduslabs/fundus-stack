import { waitUntil } from "@fundusstack/testing";
import { probeReadiness } from "./probeReadiness.ts";

/** How long a service may take to become ready, in milliseconds. */
const READY_TIMEOUT_MS = 30_000;

/**
 * Waits until the service on the port is ready: migrations applied and the
 * SpiceDB schema written.
 */
export async function waitForReadiness(port: number): Promise<void> {
  await waitUntil(() => probeReadiness(port), {
    timeoutMs: READY_TIMEOUT_MS,
    description: `the service on port ${port} to become ready`,
  });
}
