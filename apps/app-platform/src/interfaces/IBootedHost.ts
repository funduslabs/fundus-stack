import type { PlatformFetch } from "@fundusstack/module-sdk";
import type { IPlatformRuntime, PlatformEventStream } from "@fundusstack/module-sdk/host";
import type { IPlatformClient } from "@fundusstack/platform-sdk";
import type { QueryClient } from "@tanstack/react-query";
import type { IAccess } from "./IAccess.ts";
import type { ICreatedHostRouter } from "./ICreatedHostRouter.ts";
import type { IHostI18n } from "./IHostI18n.ts";
import type { IHostLocalModule } from "./IHostLocalModule.ts";
import type { IHostModule } from "./IHostModule.ts";
import type { IHostPreferencesStore } from "./IHostPreferencesStore.ts";
import type { IModuleHost } from "./IModuleHost.ts";

/** Everything `HostConsole` renders: the state, the router and the clients of the page. */
export interface IBootedHost {
  /** The user's session as permissions change it. */
  readonly access: IAccess;
  /** The modules the platform listed, as the access check compares them. */
  readonly moduleList: readonly IHostModule[];
  /** The user's local modules the page loads instead of a registered module, or in addition. */
  readonly localModules: readonly IHostLocalModule[];
  /** Loads the page again: a changed local module changes the page's Content Security Policy. */
  readonly reload: () => void;
  /** The modules of the page and the registry of their plugins. */
  readonly modules: IModuleHost;
  /** The address the page was opened at: it waits only for its own module. */
  readonly openedAt: string;
  /** The texts in the language the page started with; `HostConsole` follows `preferences`. */
  readonly i18n: IHostI18n;
  /** The language and theme the user chose, which change while the page is open. */
  readonly preferences: IHostPreferencesStore;
  /** The platform API with the session of the page. */
  readonly fetch: PlatformFetch;
  /** The event stream of the tenant. */
  readonly events: PlatformEventStream;
  /** The event bus, language and theme every module of the page shares. */
  readonly runtime: IPlatformRuntime;
  /** The query client of the page. */
  readonly queryClient: QueryClient;
  /** The router of the console. */
  readonly router: ICreatedHostRouter["router"];
  /** The client of the hooks of `@fundusstack/platform-sdk/react` in the host's own pages. */
  readonly platformClient: IPlatformClient;
}
