import { FundusError } from "@fundusstack/core";

/** `<slug>.<resource>.<event>`, or a prefix of it with `.*`. */
const EVENT_TYPE_PATTERN = /^[a-z][a-z0-9-]*(?:\.[a-z][a-z0-9_]*)*\.(?:\*|[a-z][a-z0-9_]*)$/u;

/** Refuses anything but one event type or a `<prefix>.*` wildcard. */
export function assertEventTypePattern(pattern: string): void {
  if (typeof pattern !== "string" || !EVENT_TYPE_PATTERN.test(pattern)) {
    throw new FundusError(
      "bad_request",
      `The event stream takes one event type or a "<slug>.*" wildcard, not ${JSON.stringify(pattern)}.`,
    );
  }
}

/** Whether `type` is the event type `pattern` names or lies below its wildcard. */
export function matchesEventType(pattern: string, type: string): boolean {
  return pattern.endsWith(".*") ? type.startsWith(pattern.slice(0, -1)) : type === pattern;
}
