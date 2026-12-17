import type { CredentialSortField } from "../interfaces/CredentialSortField.ts";
import type { ServiceAccountCredential } from "../interfaces/ServiceAccountCredential.ts";

/**
 * The cursor value of a credential for a sort field; `-infinity` for a
 * credential never used.
 */
export function credentialSortValueOf(credential: ServiceAccountCredential, field: string): string {
  const values: Readonly<Record<CredentialSortField, string>> = {
    createdAt: credential.createdAt.toISOString(),
    lastUsedAt: credential.lastUsedAt?.toISOString() ?? "-infinity",
    id: credential.id,
  };
  return values[field as CredentialSortField];
}
