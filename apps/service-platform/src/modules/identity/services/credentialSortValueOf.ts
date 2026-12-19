import type { ICredentialSortField } from "../interfaces/ICredentialSortField.ts";
import type { IServiceAccountCredential } from "../interfaces/IServiceAccountCredential.ts";

/**
 * The cursor value of a credential for a sort field; `-infinity` for a
 * credential never used.
 */
export function credentialSortValueOf(credential: IServiceAccountCredential, field: string): string {
  const values: Readonly<Record<ICredentialSortField, string>> = {
    createdAt: credential.createdAt.toISOString(),
    lastUsedAt: credential.lastUsedAt?.toISOString() ?? "-infinity",
    id: credential.id,
  };
  return values[field as ICredentialSortField];
}
