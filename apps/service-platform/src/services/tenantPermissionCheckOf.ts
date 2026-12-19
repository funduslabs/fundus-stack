import { customerPermissionObjectOf } from "./customerPermissionObjectOf.ts";
import type { IHasResourcePermissionArgs } from "../interfaces/IHasResourcePermissionArgs.ts";
import type { ITenantPermissionCheck } from "../interfaces/ITenantPermissionCheck.ts";
import { spiceDbPermissionOf } from "./spiceDbPermissionOf.ts";

/**
 * Where SpiceDB answers a tenant-wide right: a permission of a customer
 * service is `held` on its `customer_permission` object
 * (`customerPermissionObjectOf`), every other one is a permission of the
 * `tenant` (`spiceDbPermissionOf`).
 *
 * @param input - The tenant and the permission to check.
 * @returns The resource and the SpiceDB permission to check on it.
 */
export function tenantPermissionCheckOf(input: ITenantPermissionCheck): IHasResourcePermissionArgs {
  const customerPermission = customerPermissionObjectOf(input);
  if (customerPermission !== undefined) return { resource: customerPermission, permission: "held" };
  return {
    resource: { type: "tenant", id: input.tenantId },
    permission: spiceDbPermissionOf(input.permission),
  };
}
