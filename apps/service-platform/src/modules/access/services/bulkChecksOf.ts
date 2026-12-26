import { type IPermissionCheck, spiceDbPermissionNameOf } from "@fundusstack/server-sdk/spicedb";
import { customerPermissionObjectOf } from "../../../services/customerPermissionObjectOf.ts";
import type { IBulkChecksOfArgs } from "../interfaces/IBulkChecksOfArgs.ts";

/**
 * The SpiceDB checks of the checks whose subject belongs to the tenant, in
 * order: a permission of a customer service on `tenant` (`x-invoices.approve`)
 * is asked on its `customer_permission` object, every other permission by
 * its schema name.
 *
 * @param input - The permissions, resources and subjects of the checks.
 * @returns The checks to ask SpiceDB.
 */
export function bulkChecksOf(input: IBulkChecksOfArgs): IPermissionCheck[] {
  return input.permissions.flatMap((permission, index) => {
    const resource = input.resources[index];
    const subject = input.subjects[index];
    if (input.inTenant[index] !== true || subject === undefined || resource === undefined) return [];
    const customerPermission =
      resource.type === "tenant"
        ? customerPermissionObjectOf({ tenantId: resource.id, permission })
        : undefined;
    return [
      customerPermission === undefined
        ? { resource, permission: spiceDbPermissionNameOf(permission), subject }
        : { resource: customerPermission, permission: "held", subject },
    ];
  });
}
