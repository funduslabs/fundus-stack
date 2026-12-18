import type { ObjectReference } from "../interfaces/ObjectReference.ts";

/**
 * Turns an object into SpiceDB's `ObjectReference`.
 */
export function toApiObject(object: ObjectReference): Record<string, string> {
  return { objectType: object.type, objectId: object.id };
}
