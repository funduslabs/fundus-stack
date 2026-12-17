import type { PlatformPermissions, PlatformToast } from "@fundusstack/module-sdk";
import type { IEventBus, IPluginFallbacks } from "@fundusstack/module-sdk/host";
import type { IFederationRuntime } from "./IFederationRuntime.ts";
import type { IHostModule } from "./IHostModule.ts";
import type { IHostSession } from "./IHostSession.ts";

/** The arguments of `createModuleHost`. */
export interface ICreateModuleHostArgs {
  /** The session the modules start with. */
  readonly session: IHostSession;
  /** The modules of the tenant, in the order of the platform's list. */
  readonly modules: readonly IHostModule[];
  /** The Module Federation runtime the modules load with. */
  readonly federation: IFederationRuntime;
  /** The user's current permissions, which every platform object asks on each check. */
  readonly permissions: PlatformPermissions;
  /** Shows a module's toast. */
  readonly toast: (toast: PlatformToast) => void;
  /** The event bus of the page: listeners of the modules receive their events on it. */
  readonly bus: IEventBus;
  /** What a plugin's place shows while it loads and after it failed. */
  readonly fallbacks?: Partial<IPluginFallbacks>;
  /** How long a module may take to arrive; 10 s by default. */
  readonly timeoutMs?: number;
}
