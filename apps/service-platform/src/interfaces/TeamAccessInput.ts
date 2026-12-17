import type { TenantTransaction } from "../shared/database/interfaces/TenantTransaction.ts";

/**
 * A team whose new members get what it confers.
 */
export interface TeamAccessInput {
  /** The open transaction of the request's tenant. */
  readonly transaction: TenantTransaction;
  /** The team. */
  readonly teamId: string;
  /** The teams above it, whose assignments with `includeSubteams` reach its members too. */
  readonly ancestorIds: readonly string[];
}
