import { setTimeout as sleep } from "node:timers/promises";
import type { WaitOptions } from "../interfaces/WaitOptions.ts";

/** Pause between two attempts, in milliseconds. */
const POLL_INTERVAL_MS = 100;

/**
 * Calls `attempt` until it returns a value other than `undefined` or the
 * timeout passes, then returns the value or fails with `description`. For
 * things that happen asynchronously: mails, webhook deliveries, a process
 * becoming healthy.
 */
export async function waitUntil<T>(
  attempt: () => Promise<T | undefined> | T | undefined,
  options: WaitOptions,
): Promise<T> {
  const deadline = Date.now() + options.timeoutMs;
  for (;;) {
    const value = await attempt();
    if (value !== undefined) return value;
    if (Date.now() > deadline)
      throw new Error(`Timed out after ${options.timeoutMs} ms waiting for ${options.description}.`);
    await sleep(options.intervalMs ?? POLL_INTERVAL_MS);
  }
}
