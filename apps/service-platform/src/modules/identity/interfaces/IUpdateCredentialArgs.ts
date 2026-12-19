import type { IServiceAccountCredential } from "./IServiceAccountCredential.ts";

/**
 * A change of a credential.
 */
export interface IUpdateCredentialArgs {
  /** The credential. */
  readonly credentialId: string;
  /** The columns to change. */
  readonly changes: Partial<Pick<IServiceAccountCredential, "lastUsedAt" | "revokedAt">>;
}
