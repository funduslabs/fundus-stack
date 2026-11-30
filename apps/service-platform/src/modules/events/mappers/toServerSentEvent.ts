import type { FundusEvent } from "@fundusstack/core";

/**
 * One server-sent event: the event id as `id:` and the `FundusEvent` as
 * one `data:` line.
 */
export function toServerSentEvent(event: FundusEvent): string {
  return `id: ${event.id}\ndata: ${JSON.stringify(event)}\n\n`;
}
