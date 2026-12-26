import type { IObjectReference } from "@fundusstack/server-sdk/spicedb";

/**
 * Reads an `ObjectRef` of the authorisation API, `<type>:<id>`; the
 * request schema has checked its form.
 *
 * @param reference - The text `<type>:<id>`, split at its first colon.
 * @returns The type and id.
 */
export function toObjectReference(reference: string): IObjectReference {
  const separator = reference.indexOf(":");
  return { type: reference.slice(0, separator), id: reference.slice(separator + 1) };
}
