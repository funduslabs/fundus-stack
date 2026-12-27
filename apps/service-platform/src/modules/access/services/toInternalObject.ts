import type { ISubjectReference } from "@fundusstack/server-sdk/spicedb";
import type { IToInternalObjectArgs } from "../interfaces/IToInternalObjectArgs.ts";
import { customerResourcePrefixOf } from "./customerResourcePrefixOf.ts";
import { customerResourceTypeOf } from "./customerResourceTypeOf.ts";

/**
 * The SpiceDB object of an object of the authorisation API: a resource of
 * a customer service (`x-invoices/invoice:42` in tenant `T`) is
 * `customer_resource:T/x-invoices/invoice/42`, so the same slug in two
 * tenants never names the same object; every other object stays as it is.
 *
 * @param input - The object as the authorisation API names it and the tenant it belongs to.
 * @returns The object as SpiceDB stores it.
 */
export function toInternalObject(input: IToInternalObjectArgs): ISubjectReference {
  const { object } = input;
  const type = customerResourceTypeOf(object.type);
  if (type === undefined) return object;
  return {
    ...object,
    type: "customer_resource",
    id: `${customerResourcePrefixOf({ tenantId: input.tenantId, ...type })}${object.id}`,
  };
}
