import type { IObjectReference } from "@fundusstack/authz";
import { isCustomerServiceSlug } from "./isCustomerServiceSlug.ts";
import type { TenantPermissionCheckInput } from "../interfaces/TenantPermissionCheckInput.ts";

/**
 * The SpiceDB object of a permission that a customer service of the tenant
 * declares: `x-invoices.approve` in tenant `T` is
 * `customer_permission:T/x-invoices/approve`, so the same slug in two
 * tenants never names the same object. `undefined` for every other
 * permission, which is one of the `tenant` definition.
 */
export function customerPermissionObjectOf(input: TenantPermissionCheckInput): IObjectReference | undefined {
  const separator = input.permission.indexOf(".");
  const slug = input.permission.slice(0, separator);
  if (separator < 0 || !isCustomerServiceSlug(slug)) return undefined;
  return {
    type: "customer_permission",
    id: `${input.tenantId}/${slug}/${input.permission.slice(separator + 1)}`,
  };
}
