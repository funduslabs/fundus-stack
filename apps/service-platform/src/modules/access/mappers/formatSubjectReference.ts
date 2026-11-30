import type { SubjectReference } from "../../../shared/clients/spicedb/index.ts";

/**
 * Writes a subject the way the authorisation API shows it:
 * `<type>:<id>` or `<type>:<id>#<relation>`.
 */
export function formatSubjectReference(subject: SubjectReference): string {
  return `${subject.type}:${subject.id}${subject.relation === undefined ? "" : `#${subject.relation}`}`;
}
