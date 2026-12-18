import type { ISubjectReference } from "../interfaces/ISubjectReference.ts";
import { toApiObject } from "./toApiObject.ts";

/**
 * Turns a subject into SpiceDB's `SubjectReference`.
 */
export function toApiSubject(subject: ISubjectReference): Record<string, unknown> {
  return {
    object: toApiObject(subject),
    ...(subject.relation === undefined ? {} : { optionalRelation: subject.relation }),
  };
}
