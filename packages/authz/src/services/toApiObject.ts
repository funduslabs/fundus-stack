import type { IObjectReference } from "../interfaces/IObjectReference.ts";

/**
 * Turns an object into SpiceDB's `ObjectReference`.
 */
export function toApiObject(object: IObjectReference): Record<string, string> {
  return { objectType: object.type, objectId: object.id };
}
