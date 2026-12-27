import type { IActor } from "@fundusstack/platform-sdk/core";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IServiceAccountCredential } from "./IServiceAccountCredential.ts";

/**
 * Credentials of service accounts to end inside an open transaction.
 */
export interface IEndServiceAccountCredentialsArgs {
  /** The open transaction of the tenant. */
  readonly transaction: ITenantTransaction;
  /** The credentials, not revoked yet. */
  readonly credentials: readonly IServiceAccountCredential[];
  /** Who caused it. */
  readonly actor: IActor;
  /** Why: `revoked`, `service_account_suspended`, `service_account_deleted` or `tenant_suspended`. */
  readonly reason: string;
}
