import type { IServerEventSource } from "./IServerEventSource.ts";

/** The arguments of `createEventBus`. */
export interface ICreateEventBusArgs {
  /** The realtime channel; without it, server events never arrive. */
  readonly server?: IServerEventSource;
  /** Gets every error of a handler or a listener's `load`; `reportError` of the page by default. */
  readonly onError?: (error: unknown) => void;
}
