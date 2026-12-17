import type { IEntityHit } from "./IEntityHit.ts";
import type { IEntitySearch } from "./IEntitySearch.ts";

/** The objects one kind of search found. */
export interface IEntityResults {
  /** The kind. */
  readonly search: IEntitySearch;
  /** What it found. */
  readonly hits: readonly IEntityHit[];
}
