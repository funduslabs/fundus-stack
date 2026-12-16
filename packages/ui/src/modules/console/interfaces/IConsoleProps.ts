import type { IConsolePage } from "./IConsolePage.ts";

/** Props of {@link Console}. */
export interface IConsoleProps {
  /** The page that is open first. Defaults to `overview`. */
  readonly initialPage?: IConsolePage;
}
