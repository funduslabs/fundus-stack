import type { SubjectReference } from "@fundusstack/authz";

/**
 * Writes a subject or object reference as `<type>:<id>` or `<type>:<id>#<relation>`.
 */
export function formatSubjectReference(subject: SubjectReference): string {
  return `${subject.type}:${subject.id}${subject.relation === undefined ? "" : `#${subject.relation}`}`;
}
