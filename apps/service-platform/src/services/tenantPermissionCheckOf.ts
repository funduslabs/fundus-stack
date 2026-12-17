import { customerPermissionObjectOf } from "./customerPermissionObjectOf.ts";
import type { ResourcePermissionInput } from "../interfaces/ResourcePermissionInput.ts";
import type { TenantPermissionCheckInput } from "../interfaces/TenantPermissionCheckInput.ts";
import { spiceDbPermissionOf } from "./spiceDbPermissionOf.ts";

/**
 * Where SpiceDB answers a tenant-wide right: a permission of a customer
 * service is `held` on its `customer_permission` object
 * (`customerPermissionObjectOf`), every other one is a permission of the
 * `tenant` (`spiceDbPermissionOf`).
 */
export function tenantPermissionCheckOf(input: TenantPermissionCheckInput): ResourcePermissionInput {
  const customerPermission = customerPermissionObjectOf(input);
  if (customerPermission !== undefined) return { resource: customerPermission, permission: "held" };
  return {
    resource: { type: "tenant", id: input.tenantId },
    permission: spiceDbPermissionOf(input.permission),
  };
}
