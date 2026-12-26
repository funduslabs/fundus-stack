import { waitUntil } from "@fundusstack/testing-sdk/steps";
import { probeReadiness } from "./probeReadiness.ts";

/** How long a service may take to become ready, in milliseconds, unless the caller says otherwise. */
const READY_TIMEOUT_MS = 30_000;

/**
 * Waits until the service on the port is ready: migrations applied and the
 * SpiceDB schema written and the enabled products brought together with it.
 * With an authority, over HTTPS (`platform.http.tls`).
 */
export async function waitForReadiness(
  port: number,
  timeoutMs = READY_TIMEOUT_MS,
  authorityFile?: string,
): Promise<void> {
  await waitUntil(() => probeReadiness(port, authorityFile), {
    timeoutMs,
    description: `the service on port ${port} to become ready`,
  });
}
