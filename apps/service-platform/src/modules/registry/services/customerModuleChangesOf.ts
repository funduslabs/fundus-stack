import type { ICustomerModule } from "../interfaces/ICustomerModule.ts";
import type { ICustomerModuleUpdatePlan } from "../interfaces/ICustomerModuleUpdatePlan.ts";
import type { ICustomerModulesUpdateDocument } from "../interfaces/ICustomerModulesUpdateDocument.ts";

/**
 * The columns an update document changes, and the names of the changed
 * attributes; attributes equal to the stored ones change nothing.
 *
 * @param current - The customer module as stored.
 * @param attributes - The attributes of the update document.
 * @returns The columns to set and the names of the attributes that change.
 */
export function customerModuleChangesOf(
  current: ICustomerModule,
  attributes: ICustomerModulesUpdateDocument["data"]["attributes"],
): ICustomerModuleUpdatePlan {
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
