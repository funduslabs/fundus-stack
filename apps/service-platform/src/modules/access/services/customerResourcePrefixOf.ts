import type { ICustomerResourcePrefixOfArgs } from "../interfaces/ICustomerResourcePrefixOfArgs.ts";

/**
 * The prefix of the ids of the `customer_resource` objects of a customer
 * service in a tenant: `<tenant>/<slug>/<kind>/`, or `<tenant>/<slug>/` for
 * every kind.
 *
 * @param input - The tenant, the slug of the customer service and, to narrow it, the kind.
 * @returns The prefix, ending in `/`.
 */
export function customerResourcePrefixOf(input: ICustomerResourcePrefixOfArgs): string {
  return input.kind === undefined
    ? `${input.tenantId}/${input.slug}/`
    : `${input.tenantId}/${input.slug}/${input.kind}/`;
}
