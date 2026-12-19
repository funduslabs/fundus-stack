import type { ICustomerService } from "../../../interfaces/ICustomerService.ts";
import type { ICustomerServiceUpdatePlan } from "../interfaces/ICustomerServiceUpdatePlan.ts";
import type { ICustomerServicesUpdateDocument } from "../interfaces/ICustomerServicesUpdateDocument.ts";

/**
 * The columns an update document changes, and the names of the changed
 * attributes and relationships; values equal to the stored ones change
 * nothing.
 *
 * @param current - The customer service as stored.
 * @param data - The data of the update document.
 * @returns The changed columns and the names of what changed.
 */
export function customerServiceChangesOf(
  current: ICustomerService,
  data: ICustomerServicesUpdateDocument["data"],
): ICustomerServiceUpdatePlan {
  const attributes = data.attributes ?? {};
  const changed: string[] = [];
  const changes: Record<string, unknown> = {};
  for (const name of ["name", "url", "certificateAuthority", "status"] as const) {
    const value = attributes[name];
    if (value !== undefined && value !== current[name]) {
      changes[name] = value;
      changed.push(name);
    }
  }
  const serviceAccountId = serviceAccountIdOf(data);
  if (serviceAccountId !== undefined && serviceAccountId !== current.serviceAccountId) {
    changes["serviceAccountId"] = serviceAccountId;
    changed.push("serviceAccount");
  }
  return { changes, changed };
}

/**
 * The service account an update document gives the customer service.
 *
 * @param data - The data of the update document.
 * @returns Its id; `null` to remove the account; `undefined` when the document leaves it.
 */
function serviceAccountIdOf(data: ICustomerServicesUpdateDocument["data"]): string | null | undefined {
  const linkage = data.relationships?.serviceAccount;
  return linkage === undefined ? undefined : (linkage.data?.id ?? null);
}
