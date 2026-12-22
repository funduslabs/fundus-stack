import type { ISourceFolder } from "./ISourceFolder.ts";

/** A place inside a source, seen from the folder it backs. */
export interface ISourcePlace extends ISourceFolder {
  /** The path below the folder, `/` for the folder itself. */
  readonly entryPath: string;
}
