import type { IServiceAccount } from "../../../interfaces/IServiceAccount.ts";
import type { IServiceAccountSortField } from "../interfaces/IServiceAccountSortField.ts";

/**
 * The cursor value of a service account for a sort field.
 *
 * @param serviceAccount - The last service account of a page.
 * @param field - The sort field the cursor continues.
 * @returns The value of that field as text; the id for an unknown field.
 */
export function serviceAccountSortValueOf(serviceAccount: IServiceAccount, field: string): string {
  const values: Readonly<Record<string, string>> = {
    name: serviceAccount.name,
    createdAt: serviceAccount.createdAt.toISOString(),
    id: serviceAccount.id,
  } satisfies Record<IServiceAccountSortField, string>;
  return values[field] ?? serviceAccount.id;
}
