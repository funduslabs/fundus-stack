import type { IPreferences } from "./IPreferences.ts";
import type { IServerEventSource } from "./IServerEventSource.ts";

/** The arguments of `createPlatformRuntime`. */
export interface ICreatePlatformRuntimeArgs extends IPreferences {
  /** The realtime channel of the page, `createEventStream`; without it, server events never arrive. */
  readonly server?: IServerEventSource;
  /** Gets every error of a handler or a listener's `load`; `reportError` of the page by default. */
  readonly onError?: (error: unknown) => void;
}
