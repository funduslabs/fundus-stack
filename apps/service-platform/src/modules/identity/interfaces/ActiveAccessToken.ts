import type { Grant } from "./Grant.ts";
import type { OAuthToken } from "./OAuthToken.ts";

/**
 * A usable access token with its grant.
 */
export interface ActiveAccessToken {
  /** The token. */
  readonly token: OAuthToken;
  /** Its grant. */
  readonly grant: Grant;
}
