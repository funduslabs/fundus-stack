import type { User } from "../../../interfaces/User.ts";
import type { Grant } from "./Grant.ts";
import type { IssuedTokens } from "./IssuedTokens.ts";

/**
 * The tokens of a grant to answer with.
 */
export interface TokenResponseInput {
  /** The grant. */
  readonly grant: Grant;
  /** The user now. */
  readonly user: User;
  /** The new tokens. */
  readonly tokens: IssuedTokens;
  /** `nonce` for the ID token after a code exchange; null after a refresh. */
  readonly nonce: string | null;
}
