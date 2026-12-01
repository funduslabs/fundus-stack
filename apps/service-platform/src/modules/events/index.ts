/**
 * @file Public API of the events module: the intake of events products
 * deliver (`POST /events`), forwarded through the outbox, and the realtime
 * event stream (`GET /events`) fed through Valkey.
 */
export { publishEventHandler } from "./handlers/publishEventHandler.ts";
export { streamEventsHandler } from "./handlers/streamEventsHandler.ts";
export { publishRealtimeEvent } from "./services/publishRealtimeEvent.ts";
