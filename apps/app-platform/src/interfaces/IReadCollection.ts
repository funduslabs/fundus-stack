import type { IResourceObject } from "./IResourceObject.ts";

/** A page of a JSON:API collection and the cursor of the next one. */
export interface IReadCollection<TAttributes> {
  /** The resources of the page. */
  readonly data: readonly IResourceObject<TAttributes>[];
  /** The path of the next page, if any. */
  readonly next: string | undefined;
}
