import type { PlatformFetch } from "@fundusstack/module-sdk";
import type { IHostModule } from "./IHostModule.ts";
import type { IHostSession } from "./IHostSession.ts";

/** The arguments of `watchAccess`. */
export interface IWatchAccessArgs {
  /** The platform API with the session of the page. */
  readonly fetch: PlatformFetch;
  /** The session the page started with. */
  readonly session: IHostSession;
  /** The modules the platform listed when the page started. */
  readonly modules: readonly IHostModule[];
  /** Called once when the session ended or the user or tenant changed: the page must start again. */
  readonly onRestart: () => void;
  /** Called with the user's permissions whenever they changed. */
  readonly onPermissions: (permissions: readonly string[]) => void;
  /** Called once when a module was registered, changed or removed: it takes effect on the next page load. */
  readonly onModules: () => void;
  /** Registers a check to run at once, e.g. on access events; the minute's check runs anyway. */
  readonly checkOn?: (check: () => void) => void;
}
