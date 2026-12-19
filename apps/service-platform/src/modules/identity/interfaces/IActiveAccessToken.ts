import type { IGrant } from "./IGrant.ts";
import type { IOAuthToken } from "./IOAuthToken.ts";

/**
 * A usable access token with its grant.
 */
export interface IActiveAccessToken {
  /** The token. */
  readonly token: IOAuthToken;
  /** Its grant. */
  readonly grant: IGrant;
}
