import type { ICredentialSortField } from "../interfaces/ICredentialSortField.ts";
import type { IServiceAccountCredential } from "../interfaces/IServiceAccountCredential.ts";

/**
 * The cursor value of a credential for a sort field; `-infinity` for a
 * credential never used.
 *
 * @param credential - The credential the value is taken from.
 * @param field - The sort field; an unknown one falls back to the id.
 * @returns The value as text, for the cursor.
 */
export function credentialSortValueOf(credential: IServiceAccountCredential, field: string): string {
  const values: Readonly<Record<string, string>> = {
    createdAt: credential.createdAt.toISOString(),
    lastUsedAt: credential.lastUsedAt?.toISOString() ?? "-infinity",
    id: credential.id,
  } satisfies Record<ICredentialSortField, string>;
  return values[field] ?? credential.id;
}
