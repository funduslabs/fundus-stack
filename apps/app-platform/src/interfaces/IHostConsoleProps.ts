import type { IBootedHost } from "./IBootedHost.ts";

/** Props of `HostConsole`. */
export interface IHostConsoleProps {
  /** The booted host. */
  readonly host: IBootedHost;
  /** Leaves the console once the user signed out and the session has ended. */
  readonly onSignedOut: () => void;
}
