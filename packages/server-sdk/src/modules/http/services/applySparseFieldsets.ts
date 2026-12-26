import type { IJsonApiResource } from "../interfaces/IJsonApiResource.ts";
import type { IApplySparseFieldsetsArgs } from "../interfaces/IApplySparseFieldsetsArgs.ts";

/**
 * Keeps only the attributes and relationships listed in `fields[<type>]`
 * for the resource's type; a resource whose type has no fieldset is kept whole.
 *
 * @param input - The resource and the fieldsets of the request by resource type.
 * @returns The resource reduced to the requested attributes and relationships.
 */
export function applySparseFieldsets(input: IApplySparseFieldsetsArgs): IJsonApiResource {
  const fields = input.fieldsets[input.resource.type];
  if (fields === undefined) return input.resource;
  const { attributes, relationships, ...rest } = input.resource;
  return {
    ...rest,
    ...(attributes ? { attributes: pick(attributes, fields) } : {}),
    ...(relationships ? { relationships: pick(relationships, fields) } : {}),
  };
}

/** The members of `record` named in `names`. */
function pick(record: Readonly<Record<string, unknown>>, names: readonly string[]): Record<string, unknown> {
  return Object.fromEntries(Object.entries(record).filter(([name]) => names.includes(name)));
}
