import type { ISubjectReference } from "@fundusstack/server-sdk/spicedb";
import { toObjectReference } from "./toObjectReference.ts";

/**
 * Reads a `SubjectRef` of the authorisation API, `<type>:<id>` or
 * `<type>:<id>#<relation>`; the request schema has checked its form.
 *
 * @param reference - The text of the subject, split at `#` into object and relation.
 * @returns The type, id and, if the text names one, the relation.
 */
export function toSubjectReference(reference: string): ISubjectReference {
  const [object = "", relation] = reference.split("#");
  return { ...toObjectReference(object), ...(relation === undefined ? {} : { relation }) };
}
