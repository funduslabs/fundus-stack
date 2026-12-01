import type { TenantTransaction } from "../../../shared/database/index.ts";
import type { Token } from "./Token.ts";

/**
 * The token whose principal is looked up, in the transaction of its tenant.
 */
export interface TokenPrincipalInput {
  /** The open transaction. */
  readonly transaction: TenantTransaction;
  /** The token found for the bearer value. */
  readonly token: Token;
}
