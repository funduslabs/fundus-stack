import type { CustomerModule } from "../interfaces/CustomerModule.ts";
import type { CustomerModuleUpdatePlan } from "../interfaces/CustomerModuleUpdatePlan.ts";
import type { CustomerModulesUpdateDocument } from "../interfaces/CustomerModulesUpdateDocument.ts";

/**
 * The columns an update document changes, and the names of the changed
 * attributes; attributes equal to the stored ones change nothing.
 */
export function customerModuleChangesOf(
  current: CustomerModule,
  attributes: CustomerModulesUpdateDocument["data"]["attributes"],
): CustomerModuleUpdatePlan {
  const changed: string[] = [];
  const changes: Record<string, unknown> = {};
  for (const name of ["name", "description", "url", "status"] as const) {
    const value = attributes[name];
    if (value !== undefined && value !== current[name]) {
      changes[name] = value;
      changed.push(name);
    }
  }
  return { changes, changed };
}
