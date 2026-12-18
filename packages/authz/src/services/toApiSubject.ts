import type { SubjectReference } from "../interfaces/SubjectReference.ts";
import { toApiObject } from "./toApiObject.ts";

/**
 * Turns a subject into SpiceDB's `SubjectReference`.
 */
export function toApiSubject(subject: SubjectReference): Record<string, unknown> {
  return {
    object: toApiObject(subject),
    ...(subject.relation === undefined ? {} : { optionalRelation: subject.relation }),
  };
}
