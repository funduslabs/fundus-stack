import type { IEntityResults } from "./IEntityResults.ts";

/** What the platform found for the text of the command menu. */
export interface IEntitySearchState {
  /** One entry per kind the user may read, once the text has two characters. */
  readonly results: readonly IEntityResults[];
  /** Whether an answer for the current text is still outstanding. */
  readonly isSearching: boolean;
}
