import type { JsonApiResource } from "../interfaces/JsonApiResource.ts";
import type { SparseFieldsetInput } from "../interfaces/SparseFieldsetInput.ts";

/**
 * Keeps only the attributes and relationships listed in `fields[<type>]`
 * for the resource's type; a resource whose type has no fieldset is kept whole.
 */
export function applySparseFieldsets(input: SparseFieldsetInput): JsonApiResource {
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
