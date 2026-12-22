import type { IOpenFolder } from "./IOpenFolder.ts";

/** The folder the browser opens, while it is read, once it is or why it could not be. */
export interface IOpenFolderState {
  /** The folder; none while it is read, after a failure and when there is nothing the user may see. */
  readonly open: IOpenFolder | undefined;
  /** Whether the folders are being read. */
  readonly isPending: boolean;
  /** Why the folders could not be read. */
  readonly error: Error | null;
  /** Reads them again. */
  readonly retry: () => void;
}
