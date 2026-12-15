import type { CustomerService } from "../interfaces/CustomerService.ts";
import type { CustomerServiceUpdatePlan } from "../interfaces/CustomerServiceUpdatePlan.ts";
import type { CustomerServicesUpdateDocument } from "../interfaces/CustomerServicesUpdateDocument.ts";

/**
 * The columns an update document changes, and the names of the changed
 * attributes; attributes equal to the stored ones change nothing.
 */
export function customerServiceChangesOf(
  current: CustomerService,
  attributes: CustomerServicesUpdateDocument["data"]["attributes"],
): CustomerServiceUpdatePlan {
  const changed: string[] = [];
  const changes: Record<string, unknown> = {};
  for (const name of ["url", "certificateAuthority", "status"] as const) {
    const value = attributes[name];
    if (value !== undefined && value !== current[name]) {
      changes[name] = value;
      changed.push(name);
    }
  }
  return { changes, changed };
}
