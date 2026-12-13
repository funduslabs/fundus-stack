/**
 * A listener of a module: an event and the loader of its handler. Created by
 * `on` of the event bus, which is not part of the module SDK yet.
 */
export interface IModuleListener {
  /** The event the listener receives. */
  readonly event: { readonly id: string };
  /** Loads the handler on the first event. */
  readonly load: () => Promise<unknown>;
}
