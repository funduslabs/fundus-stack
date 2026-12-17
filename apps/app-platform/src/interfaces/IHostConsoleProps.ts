import type { IBootedHost } from "./IBootedHost.ts";

/** Props of `HostConsole`. */
export interface IHostConsoleProps {
  /** The booted host. */
  readonly host: IBootedHost;
  /** Ends the session and leaves the console. */
  readonly onSignOut: () => void;
}
