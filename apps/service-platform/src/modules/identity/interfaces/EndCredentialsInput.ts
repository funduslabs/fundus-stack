import type { Actor } from "@fundusstack/core";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { ServiceAccountCredential } from "./ServiceAccountCredential.ts";

/**
 * Credentials of service accounts to end inside an open transaction.
 */
export interface EndCredentialsInput {
  /** The open transaction of the tenant. */
  readonly transaction: TenantTransaction;
  /** The credentials, not revoked yet. */
  readonly credentials: readonly ServiceAccountCredential[];
  /** Who caused it. */
  readonly actor: Actor;
  /** Why: `revoked`, `service_account_suspended`, `service_account_deleted` or `tenant_suspended`. */
  readonly reason: string;
}
