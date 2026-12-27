import type { IObjectReference } from "@fundusstack/server-sdk/spicedb";
import { isCustomerServiceSlug } from "./isCustomerServiceSlug.ts";
import type { ITenantPermissionCheck } from "../interfaces/ITenantPermissionCheck.ts";

/**
 * The SpiceDB object of a permission that a customer service of the tenant
 * declares: `x-invoices.approve` in tenant `T` is
 * `customer_permission:T/x-invoices/approve`, so the same slug in two
 * tenants never names the same object. `undefined` for every other
 * permission, which is one of the `tenant` definition.
 *
 * @param input - The tenant and the permission to check.
 * @returns The object reference, or `undefined` for a permission of no customer service.
 */
export function customerPermissionObjectOf(input: ITenantPermissionCheck): IObjectReference | undefined {
  const separator = input.permission.indexOf(".");
  const slug = input.permission.slice(0, separator);
  if (separator < 0 || !isCustomerServiceSlug(slug)) return undefined;
  return {
    type: "customer_permission",
    id: `${input.tenantId}/${slug}/${input.permission.slice(separator + 1)}`,
  };
}
