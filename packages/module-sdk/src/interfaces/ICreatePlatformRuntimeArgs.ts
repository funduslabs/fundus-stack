import type { IDemoModeState } from "./IDemoModeState.ts";
import type { IPreferences } from "./IPreferences.ts";
import type { IServerEventSource } from "./IServerEventSource.ts";

/** The arguments of `createPlatformRuntime`. */
export interface ICreatePlatformRuntimeArgs extends IPreferences {
  /** The realtime channel of the page, `createEventStream`; without it, server events never arrive. */
  readonly server?: IServerEventSource;
  /** The demo mode of the tenant; `unknown` by default. */
  readonly demoMode?: IDemoModeState;
  /** The contact link of the installation, a web page or a `mailto:` address; none by default. */
  readonly supportUrl?: string | undefined;
  /** Gets every error of a handler, a listener's `load` or a receiver of usage events; `reportError` of the page by default. */
  readonly onError?: (error: unknown) => void;
}
