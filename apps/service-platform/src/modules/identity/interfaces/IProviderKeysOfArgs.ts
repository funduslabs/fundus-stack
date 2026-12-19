import type { ITenant } from "../../../interfaces/ITenant.ts";
import type { IProviderCacheEntry } from "./IProviderCacheEntry.ts";

/**
 * The identity provider whose keys verify an ID token.
 */
export interface IProviderKeysOfArgs {
  /** The tenant for whom the way out fetches the keys. */
  readonly tenant: ITenant;
  /** The configured issuer, part of the cache key. */
  readonly issuer: string;
  /** What the replica holds of the provider. */
  readonly entry: IProviderCacheEntry;
}
