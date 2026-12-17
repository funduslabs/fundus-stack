import type { ServiceAccount } from "../../../interfaces/ServiceAccount.ts";
import type { ServiceAccountSortField } from "../interfaces/ServiceAccountSortField.ts";

/**
 * The cursor value of a service account for a sort field.
 */
export function serviceAccountSortValueOf(serviceAccount: ServiceAccount, field: string): string {
  const values: Readonly<Record<ServiceAccountSortField, string>> = {
    name: serviceAccount.name,
    createdAt: serviceAccount.createdAt.toISOString(),
    id: serviceAccount.id,
  };
  return values[field as ServiceAccountSortField];
}
