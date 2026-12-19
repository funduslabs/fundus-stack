import type { IServiceAccount } from "../../../interfaces/IServiceAccount.ts";
import type { IServiceAccountSortField } from "../interfaces/IServiceAccountSortField.ts";

/**
 * The cursor value of a service account for a sort field.
 */
export function serviceAccountSortValueOf(serviceAccount: IServiceAccount, field: string): string {
  const values: Readonly<Record<IServiceAccountSortField, string>> = {
    name: serviceAccount.name,
    createdAt: serviceAccount.createdAt.toISOString(),
    id: serviceAccount.id,
  };
  return values[field as IServiceAccountSortField];
}
