import type { ISubjectReference } from "@fundusstack/server-sdk/spicedb";

/**
 * The object of the authorisation API of a SpiceDB object, the reverse of
 * `toInternalObject`: `customer_resource:T/x-invoices/invoice/42` is
 * `x-invoices/invoice:42`; every other object stays as it is.
 *
 * @param object - The object as SpiceDB stores it.
 * @returns The object as the authorisation API names it.
 */
export function toExternalObject(object: ISubjectReference): ISubjectReference {
  if (object.type !== "customer_resource") return object;
  const [, slug = "", kind = "", ...rest] = object.id.split("/");
  return { ...object, type: `${slug}/${kind}`, id: rest.join("/") };
}
