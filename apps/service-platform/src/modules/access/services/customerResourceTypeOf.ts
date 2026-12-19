import type { ICustomerResourceType } from "../interfaces/ICustomerResourceType.ts";

/** `x-<name>/<kind>`: the slug of a customer service and a kind in snake case. */
const CUSTOMER_RESOURCE_TYPE = /^(x-[a-z0-9][a-z0-9-]{0,60})\/([a-z][a-z0-9_]*)$/u;

/**
 * The slug and kind of a resource type of a customer service
 * (`x-invoices/invoice`), or `undefined` for every other type.
 *
 * @param type - The object type of the authorisation API to recognise.
 * @returns The slug and kind, or `undefined` when the type is not one of a customer service.
 */
export function customerResourceTypeOf(type: string): ICustomerResourceType | undefined {
  const match = CUSTOMER_RESOURCE_TYPE.exec(type);
  return match?.[1] === undefined || match[2] === undefined ? undefined : { slug: match[1], kind: match[2] };
}
