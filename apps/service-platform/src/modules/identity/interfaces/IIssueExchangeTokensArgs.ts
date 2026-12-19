import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IUser } from "../../../interfaces/IUser.ts";
import type { IApplication } from "./IApplication.ts";
import type { IGrant } from "./IGrant.ts";

/**
 * The tokens to issue at the end of an accepted code exchange or refresh.
 */
export interface IIssueExchangeTokensArgs {
  /** The tenant's transaction. */
  readonly transaction: ITenantTransaction;
  /** The authenticated application. */
  readonly application: IApplication;
  /** The grant the tokens belong to. */
  readonly grant: IGrant;
  /** The active user of the grant. */
  readonly user: IUser;
  /** When the exchange happens. */
  readonly at: Date;
  /** The `nonce` of the authorization request, for the ID token. */
  readonly nonce: string | null;
}
