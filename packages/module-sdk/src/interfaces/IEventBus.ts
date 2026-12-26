import type { IError, IResult } from "@fundusstack/platform-sdk/core";
import type { IBusEvent } from "./IBusEvent.ts";
import type { IEventHandler } from "./IEventHandler.ts";
import type { IListenArgs } from "./IListenArgs.ts";

/**
 * The event bus of a page: browser events of the host and the modules and
 * the server events of the realtime channel. Browser events never leave the
 * tab; there is no replay and no answer, and a failing handler affects
 * nobody else.
 */
export interface IEventBus {
  /**
   * Delivers a browser event to every receiver, as `publisher` (a module's
   * slug, `platform` for the host). Refuses an emitted event of another
   * owner, a server event and an event of another copy of the SDK.
   */
  publish(publisher: string, event: IBusEvent, payload: unknown): IResult<undefined, IError>;
  /** Receives an event until the returned function is called. */
  subscribe(event: IBusEvent, handler: IEventHandler<unknown>): () => void;
  /** Receives the event of a listener of `on`, loading its handler on the first event. */
  listen(args: IListenArgs): () => void;
  /** Drops every receiver (sign-out, change of tenant). */
  close(): void;
}
