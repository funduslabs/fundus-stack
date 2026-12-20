import type { ITenant } from "../../../interfaces/ITenant.ts";

/**
 * A JSON document of an identity provider to fetch.
 */
export interface IFetchProviderJsonArgs {
  /** The tenant for whom the way out makes the call. */
  readonly tenant: ITenant;
  /** The URL of the document. */
  readonly url: string;
  /** The largest document read. */
  readonly maxBytes: number;
}
