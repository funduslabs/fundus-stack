import type { ICustomerResourcePrefixOfArgs } from "../interfaces/ICustomerResourcePrefixOfArgs.ts";

/**
 * The prefix of the ids of the `customer_resource` objects of a customer
 * service in a tenant: `<tenant>/<slug>/<kind>/`, or `<tenant>/<slug>/` for
 * every kind.
 */
export function customerResourcePrefixOf(input: ICustomerResourcePrefixOfArgs): string {
  return input.kind === undefined
    ? `${input.tenantId}/${input.slug}/`
    : `${input.tenantId}/${input.slug}/${input.kind}/`;
}
