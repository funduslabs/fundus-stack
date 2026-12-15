import type { IEvent } from "./IEvent.ts";
import type { IServerEvent } from "./IServerEvent.ts";

/** Anything the event bus delivers: a browser event or an event type of the realtime channel. */
export type IBusEvent = IEvent | IServerEvent;
