import type { IFakeUsageReceiver } from "../interfaces/IFakeUsageReceiver.ts";
import type { IUsageEvent } from "../interfaces/IUsageEvent.ts";
import type { IUsagePage } from "../interfaces/IUsagePage.ts";

/**
 * A receiver of usage events that keeps what it gets, for tests and stories.
 * Events arrive a moment after they are reported, as in the host:
 *
 * ```ts
 * const usage = createFakeUsageReceiver();
 * const test = createTestPlatform({ usageReceiver: usage });
 * await expect.poll(() => usage.events.map(({ name }) => name)).toEqual(["flow_started"]);
 * ```
 *
 * @returns The receiver with its pages and events.
 */
export function createFakeUsageReceiver(): IFakeUsageReceiver {
  const pages: IUsagePage[] = [];
  const events: IUsageEvent[] = [];
  return {
    pages,
    events,
    onPageAnnounced: (page) => void pages.push(page),
    onEvent: (event) => void events.push(event),
  };
}
