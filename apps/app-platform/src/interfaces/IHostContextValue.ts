import type { PlatformFetch } from "@fundusstack/module-sdk";
import type { IServerEventSource } from "@fundusstack/module-sdk/host";
import type { ICheckedModule } from "./ICheckedModule.ts";
import type { IHostI18n } from "./IHostI18n.ts";
import type { IHostLocalModule } from "./IHostLocalModule.ts";
import type { IModuleCheck } from "./IModuleCheck.ts";
import type { IHostPreferences } from "./IHostPreferences.ts";
import type { IHostState } from "./IHostState.ts";

/**
 * What the host's own components read: the session, the products, i18n,
 * the language and theme, the platform API, the realtime channel and
 * sign-out.
 */
export interface IHostContextValue extends IHostState {
  /** The host's texts in the current language. */
  readonly i18n: IHostI18n;
  /** The language and theme the user chose. */
  readonly preferences: IHostPreferences;
  /** Changes the language, the theme or both, at once for the console and every module. */
  readonly setPreferences: (changes: Partial<IHostPreferences>) => void;
  /** The platform API with the session of the page, for the host's own pages. */
  readonly fetch: PlatformFetch;
  /** The realtime channel of the page, for the host's own components; it may lose events. */
  readonly events: IServerEventSource;
  /** The user's local modules the page loaded, for the banner that names them. */
  readonly localModules: readonly IHostLocalModule[];
  /** Loads the page again, after a change to a local module. */
  readonly reload: () => void;
  /** Ends the session and leaves the console. */
  readonly signOut: () => void;
  /** Runs the checks of a customer module before it is switched on, in this browser only. */
  readonly checkModule: (module: ICheckedModule) => Promise<IModuleCheck>;
}
