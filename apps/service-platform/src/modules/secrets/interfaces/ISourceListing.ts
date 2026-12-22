import type { ISourcePlace } from "./ISourcePlace.ts";

/** What a list of secrets by path asks: the one place in a source, if it names one. */
export interface ISourceListing {
  /** The place; absent when the paths are of the internal store. */
  readonly place?: ISourcePlace;
}
