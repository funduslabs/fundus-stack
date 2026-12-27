import type { IEventEnvelope } from "@fundusstack/platform-sdk/core";

/**
 * One server-sent event: the event id as `id:` and the `IEventEnvelope` as
 * one `data:` line.
 *
 * @param event - The event to send down the stream.
 * @returns The text of the server-sent event, ending in a blank line.
 */
export function toServerSentEvent(event: IEventEnvelope): string {
  return `id: ${event.id}\ndata: ${JSON.stringify(event)}\n\n`;
}
