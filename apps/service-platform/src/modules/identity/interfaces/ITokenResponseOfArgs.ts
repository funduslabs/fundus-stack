import type { IUser } from "../../../interfaces/IUser.ts";
import type { IGrant } from "./IGrant.ts";
import type { IIssuedTokens } from "./IIssuedTokens.ts";

/**
 * The tokens of a grant to answer with.
 */
export interface ITokenResponseOfArgs {
  /** The grant. */
  readonly grant: IGrant;
  /** The user now. */
  readonly user: IUser;
  /** The new tokens. */
  readonly tokens: IIssuedTokens;
  /** `nonce` for the ID token after a code exchange; null after a refresh. */
  readonly nonce: string | null;
}
