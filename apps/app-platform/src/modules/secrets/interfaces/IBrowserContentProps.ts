import type { IOpenFolderState } from "./IOpenFolderState.ts";

/** Props of `BrowserContent`. */
export interface IBrowserContentProps {
  /** The folder the browser opens. */
  readonly state: IOpenFolderState;
  /** The text to search for; none while the user does not search. */
  readonly search: string | undefined;
}
