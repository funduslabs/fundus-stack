import type { ISourceEntryResource } from "./ISourceEntryResource.ts";

/** Props of `SourcePathEntry`. */
export interface ISourcePathEntryProps {
  /** The entry. */
  readonly entry: ISourceEntryResource;
  /** The open path. */
  readonly path: string;
  /** Called with the path of the folder the user opens. */
  readonly onPathChange: (path: string) => void;
}
