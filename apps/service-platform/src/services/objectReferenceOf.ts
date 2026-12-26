import type { IObjectReference } from "@fundusstack/server-sdk/spicedb";

/**
 * The object a queued resource names, `<type>:<id>` as
 * `enqueueRelationshipWrite` writes it.
 *
 * @param resource - The resource of the outbox message.
 * @returns The type and id of the object.
 */
export function objectReferenceOf(resource: string): IObjectReference {
  const separator = resource.indexOf(":");
  return { type: resource.slice(0, separator), id: resource.slice(separator + 1) };
}
