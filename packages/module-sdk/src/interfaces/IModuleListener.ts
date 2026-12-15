import type { IBusEvent } from "./IBusEvent.ts";

/**
 * A listener of a module, as `on` returns it: an event and the loader of its
 * handler, which the host loads on the first event.
 */
export interface IModuleListener {
  /** The event the listener receives. */
  readonly event: IBusEvent;
  /** Loads the handler, an `IListenerHandler` of the event's payload. */
  readonly load: () => Promise<unknown>;
}
