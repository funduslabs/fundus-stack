import type { ISubjectReference } from "../interfaces/ISubjectReference.ts";
import { toApiObject } from "./toApiObject.ts";

/**
 * Turns a subject into SpiceDB's `SubjectReference`.
 *
 * @param subject - The subject by type and id, with an optional relation for a set of subjects.
 * @returns The `SubjectReference`; `optionalRelation` is present only when the subject has a relation.
 */
export function toApiSubject(subject: ISubjectReference): Record<string, unknown> {
  return {
    object: toApiObject(subject),
    ...(subject.relation === undefined ? {} : { optionalRelation: subject.relation }),
  };
}
