import type { IEventEnvelope } from "@fundusstack/core";

/**
 * One server-sent event: the event id as `id:` and the `IEventEnvelope` as
 * one `data:` line.
 */
export function toServerSentEvent(event: IEventEnvelope): string {
  return `id: ${event.id}\ndata: ${JSON.stringify(event)}\n\n`;
}
