import type { SubjectReference } from "@funduslabs/authz";
import { toObjectReference } from "./toObjectReference.ts";

/**
 * Reads a `SubjectRef` of the authorisation API, `<type>:<id>` or
 * `<type>:<id>#<relation>`; the request schema has checked its form.
 */
export function toSubjectReference(reference: string): SubjectReference {
  const [object = "", relation] = reference.split("#");
  return { ...toObjectReference(object), ...(relation === undefined ? {} : { relation }) };
}
