import type { JSONWebKeySet } from "jose";
import type { IOpenIdProviderMetadata } from "./IOpenIdProviderMetadata.ts";

/**
 * What a replica keeps of an identity provider: its discovery document and,
 * once fetched, its keys.
 */
export interface IProviderCacheEntry {
  /** The discovery document. */
  readonly metadata: IOpenIdProviderMetadata;
  /** The signing keys; absent until the first ID token is verified. */
  readonly jwks?: JSONWebKeySet;
  /** When the discovery document was fetched, in milliseconds since the epoch. */
  readonly fetchedAt: number;
}
