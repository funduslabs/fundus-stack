import type { IFolderResource } from "./IFolderResource.ts";

/** Props of `SearchResults`. */
export interface ISearchResultsProps {
  /** The text to search for. */
  readonly search: string;
  /** Every folder the user may list. */
  readonly folders: readonly IFolderResource[];
}
