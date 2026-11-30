/**
 * @file Public API of the events module: the intake of events products
 * deliver (`POST /events`), forwarded through the outbox.
 */
export { publishEventHandler } from "./handlers/publishEventHandler.ts";
