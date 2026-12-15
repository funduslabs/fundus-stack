import type { ServiceAccountCredential } from "./ServiceAccountCredential.ts";

/**
 * A change of a credential.
 */
export interface UpdateCredentialInput {
  /** The credential. */
  readonly credentialId: string;
  /** The columns to change. */
  readonly changes: Partial<Pick<ServiceAccountCredential, "lastUsedAt" | "revokedAt">>;
}
