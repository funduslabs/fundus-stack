import type { IEventBus } from "./IEventBus.ts";
import type { IPreferencesStore } from "./IPreferencesStore.ts";

/**
 * What every module of a page shares: the event bus and the language and
 * theme. `PlatformRuntimeProvider` gives it to the hooks.
 */
export interface IPlatformRuntime {
  /** The event bus of the page. */
  readonly bus: IEventBus;
  /** The language and theme of the user. */
  readonly preferences: IPreferencesStore;
}
