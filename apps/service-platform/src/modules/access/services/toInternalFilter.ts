import type { IReadRelationshipsFilter } from "@fundusstack/server-sdk/spicedb";
import type { IToInternalFilterArgs } from "../interfaces/IToInternalFilterArgs.ts";
import { customerResourcePrefixOf } from "./customerResourcePrefixOf.ts";
import { customerResourceTypeOf } from "./customerResourceTypeOf.ts";
import { toInternalObject } from "./toInternalObject.ts";

/**
 * The SpiceDB filter of a relationship filter of the authorisation API: a
 * resource type of a customer service (`x-invoices/invoice`) reads the
 * `customer_resource` objects of the tenant below its prefix, or the one
 * object of `resourceId`; a subject of one is its `customer_resource`.
 *
 * @param input - The filter as the authorisation API states it and the tenant to read in.
 * @returns The filter to read SpiceDB with.
 */
export function toInternalFilter(input: IToInternalFilterArgs): IReadRelationshipsFilter {
  const { tenantId, filter } = input;
  const { subject, ...rest } = filter;
  const internalSubject = subject === undefined ? undefined : internalSubjectOf(tenantId, subject);
  const type = filter.resourceType === undefined ? undefined : customerResourceTypeOf(filter.resourceType);
  const resource: IReadRelationshipsFilter =
    type === undefined
      ? rest
      : {
          ...rest,
          resourceType: "customer_resource",
          ...(filter.resourceId === undefined
            ? { resourceIdPrefix: customerResourcePrefixOf({ tenantId, ...type }) }
            : { resourceId: `${customerResourcePrefixOf({ tenantId, ...type })}${filter.resourceId}` }),
        };
  return { ...resource, ...(internalSubject === undefined ? {} : { subject: internalSubject }) };
}

/** The subject of a filter in SpiceDB's form; one of a customer service without an id is every `customer_resource`. */
function internalSubjectOf(
  tenantId: string,
  subject: NonNullable<IReadRelationshipsFilter["subject"]>,
): NonNullable<IReadRelationshipsFilter["subject"]> {
  if (customerResourceTypeOf(subject.type) === undefined) return subject;
  if (subject.id === undefined) return { ...subject, type: "customer_resource" };
  return toInternalObject({ tenantId, object: { ...subject, id: subject.id } });
}
