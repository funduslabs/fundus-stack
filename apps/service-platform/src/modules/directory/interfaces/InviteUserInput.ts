import type { TenantTransaction } from "../../../shared/database/index.ts";

/**
 * An invitation to create inside the caller's tenant transaction.
 */
export interface InviteUserInput {
  /** The open transaction of the tenant the user is invited to. */
  readonly transaction: TenantTransaction;
  /** Invited address. */
  readonly email: string;
  /** Built-in roles given on acceptance, e.g. `owner`. */
  readonly roles: readonly string[];
  /** Teams the user joins on acceptance. */
  readonly teams: readonly string[];
  /** The inviting user; null for the owner invitation of an operator. */
  readonly invitedBy: string | null;
}
