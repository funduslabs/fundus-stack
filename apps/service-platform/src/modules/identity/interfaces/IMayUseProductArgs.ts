import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IUserPrincipal } from "../../../interfaces/IUserPrincipal.ts";

/**
 * Whether a user may use a product now.
 */
export interface IMayUseProductArgs {
  /** The user. */
  readonly principal: IUserPrincipal;
  /** The product slug. */
  readonly product: string;
  /** The transaction of the user's tenant, when the caller has one open: it is read in, never beside it. */
  readonly transaction?: ITenantTransaction | undefined;
}
