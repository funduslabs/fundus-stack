import type { IDemoModeState } from "./IDemoModeState.ts";
import type { IEventBus } from "./IEventBus.ts";
import type { IPreferencesStore } from "./IPreferencesStore.ts";
import type { ISupportStore } from "./ISupportStore.ts";
import type { IUsageStore } from "../modules/usage/interfaces/IUsageStore.ts";

/**
 * What every module of a page shares: the event bus, the language and
 * theme, the demo mode of the tenant, the help and the usage events.
 * `PlatformRuntimeProvider` gives it to the hooks.
 */
export interface IPlatformRuntime {
  /** The event bus of the page. */
  readonly bus: IEventBus;
  /** The language and theme of the user. */
  readonly preferences: IPreferencesStore;
  /** The demo mode of the tenant, as the page started with it. */
  readonly demoMode: IDemoModeState;
  /** The contact link of the installation and the dialog with the help. */
  readonly support: ISupportStore;
  /** Takes the usage events of the host and the modules; they go nowhere without a receiver. */
  readonly usage: IUsageStore;
}
