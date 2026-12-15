import type { IServerEventEnvelope } from "./IServerEventEnvelope.ts";

/** Where the event bus receives server events from: the realtime channel of `createEventStream`. */
export interface IServerEventSource {
  /** Subscribes to one event type; returns the function that unsubscribes. */
  subscribe(type: string, handler: (event: IServerEventEnvelope) => void): () => void;
}
