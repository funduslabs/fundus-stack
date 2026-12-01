import type { ServerResponse } from "node:http";
import { setTimeout as sleep } from "node:timers/promises";

/** Pause between two events of `…/stream/long` and `…/stream/endless`, shorter than the test's `durations.proxyIdleTimeout`. */
const EVENT_INTERVAL_MS = 400;

/** Events of `…/stream/long`: together longer than the test's `durations.proxyTimeout`. */
const LONG_STREAM_EVENTS = 8;

/** Silence of `…/stream/idle` after its first event, longer than the test's `durations.proxyIdleTimeout`. */
const IDLE_MS = 3000;

/**
 * Answers `…/stream/<kind>` of the stub product with server-sent events,
 * the way an MCP server streams a long tool call: `long` sends 8 events
 * 400 ms apart and ends (longer than `proxyTimeout`, never idle), `idle`
 * sends one event and then nothing for 3 s, `endless` sends an event every
 * 400 ms until the connection closes. The headers go out at once. Calls
 * `onClosedEarly` when the platform closes the connection before the
 * stream ended.
 */
export async function answerWithEventStream(
  kind: string,
  response: ServerResponse,
  onClosedEarly: () => void,
): Promise<void> {
  response.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-store" });
  response.flushHeaders();
  response.once("close", () => {
    if (!response.writableEnded) onClosedEarly();
  });
  const send = (n: number): boolean => {
    if (response.destroyed) return false;
    response.write(`data: {"n":${n}}\n\n`);
    return true;
  };
  if (kind === "idle") {
    send(1);
    await sleep(IDLE_MS);
    if (send(2)) response.end();
    return;
  }
  const events = kind === "endless" ? Number.POSITIVE_INFINITY : LONG_STREAM_EVENTS;
  for (let n = 1; n <= events; n += 1) {
    if (!send(n)) return;
    await sleep(EVENT_INTERVAL_MS);
  }
  if (!response.destroyed) response.end();
}
