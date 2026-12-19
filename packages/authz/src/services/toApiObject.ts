import type { IObjectReference } from "../interfaces/IObjectReference.ts";

/**
 * Turns an object into SpiceDB's `ObjectReference`.
 *
 * @param object - The object, by its type and id.
 * @returns The `ObjectReference` with `objectType` and `objectId`.
 */
export function toApiObject(object: IObjectReference): Record<string, string> {
  return { objectType: object.type, objectId: object.id };
}
