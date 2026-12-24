import type { IDemoModeState } from "./IDemoModeState.ts";
import type { IEventBus } from "./IEventBus.ts";
import type { IPreferencesStore } from "./IPreferencesStore.ts";

/**
 * What every module of a page shares: the event bus, the language and
 * theme, and the demo mode of the tenant. `PlatformRuntimeProvider` gives it
 * to the hooks.
 */
export interface IPlatformRuntime {
  /** The event bus of the page. */
  readonly bus: IEventBus;
  /** The language and theme of the user. */
  readonly preferences: IPreferencesStore;
  /** The demo mode of the tenant, as the page started with it. */
  readonly demoMode: IDemoModeState;
}
