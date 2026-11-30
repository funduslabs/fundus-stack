import type { ObjectReference } from "../../../shared/clients/spicedb/index.ts";

/**
 * Reads an `ObjectRef` of the authorisation API, `<type>:<id>`; the
 * request schema has checked its form.
 */
export function toObjectReference(reference: string): ObjectReference {
  const separator = reference.indexOf(":");
  return { type: reference.slice(0, separator), id: reference.slice(separator + 1) };
}
