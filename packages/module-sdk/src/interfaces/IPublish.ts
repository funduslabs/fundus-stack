import type { IError, IResult } from "@fundusstack/platform-sdk/core";
import type { IEvent } from "./IEvent.ts";
import type { IPayloadOf } from "./IPayloadOf.ts";

/**
 * Publishes a browser event to every receiver in this tab, as the calling
 * module. There is no answer: the result says only whether the bus took it.
 * An emitted event of another module and a server event are refused with
 * `forbidden`.
 */
export interface IPublish {
  <TEvent extends IEvent>(event: TEvent, payload: IPayloadOf<TEvent>): IResult<undefined, IError>;
}
