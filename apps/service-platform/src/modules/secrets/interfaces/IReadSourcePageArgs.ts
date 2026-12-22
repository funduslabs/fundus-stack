import type { ITenant } from "../../../interfaces/ITenant.ts";
import type { ISourcePlace } from "./ISourcePlace.ts";

/** Input of `readSourcePage`. */
export interface IReadSourcePageArgs {
  /** The tenant. */
  readonly tenant: ITenant;
  /** Where to look. */
  readonly place: ISourcePlace;
  /** The most entries of the page. */
  readonly size: number;
  /** The cursor of the source, from the page before. */
  readonly after?: string | undefined;
}
