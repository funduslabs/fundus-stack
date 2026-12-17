import type { CustomerService } from "../../../interfaces/CustomerService.ts";
import type { CustomerServiceUpdatePlan } from "../interfaces/CustomerServiceUpdatePlan.ts";
import type { CustomerServicesUpdateDocument } from "../interfaces/CustomerServicesUpdateDocument.ts";

/**
 * The columns an update document changes, and the names of the changed
 * attributes and relationships; values equal to the stored ones change
 * nothing.
 */
export function customerServiceChangesOf(
  current: CustomerService,
  data: CustomerServicesUpdateDocument["data"],
): CustomerServiceUpdatePlan {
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
  const linkage = data.relationships?.serviceAccount;
  const serviceAccountId = linkage === undefined ? undefined : (linkage.data?.id ?? null);
  if (serviceAccountId !== undefined && serviceAccountId !== current.serviceAccountId) {
    changes["serviceAccountId"] = serviceAccountId;
    changed.push("serviceAccount");
  }
  return { changes, changed };
}
