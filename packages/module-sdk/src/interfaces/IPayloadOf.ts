import type { IEvent } from "./IEvent.ts";
import type { IServerEvent } from "./IServerEvent.ts";
import type { IServerEventEnvelope } from "./IServerEventEnvelope.ts";

/**
 * What a handler of an event gets: the payload of a browser event, the
 * envelope of a server event.
 */
export type IPayloadOf<TEvent> =
  TEvent extends IEvent<infer TPayload>
    ? TPayload
    : TEvent extends IServerEvent<infer TData>
      ? IServerEventEnvelope<TData>
      : never;
