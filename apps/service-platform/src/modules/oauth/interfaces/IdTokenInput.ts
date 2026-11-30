import type { User } from "../../directory/index.ts";
import type { Grant } from "./Grant.ts";

/**
 * What an ID token says.
 */
export interface IdTokenInput {
  /** The grant. */
  readonly grant: Grant;
  /** The user now. */
  readonly user: User;
  /** `nonce` of the authorization request, or null. */
  readonly nonce: string | null;
}
