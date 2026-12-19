import type { IUser } from "../../../interfaces/IUser.ts";
import type { IGrant } from "./IGrant.ts";

/**
 * What an ID token says.
 */
export interface ISignIdTokenArgs {
  /** The grant. */
  readonly grant: IGrant;
  /** The user now. */
  readonly user: IUser;
  /** `nonce` of the authorization request, or null. */
  readonly nonce: string | null;
}
