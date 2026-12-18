import type { ISubjectReference } from "@fundusstack/authz";

/**
 * Writes a subject or object reference as `<type>:<id>` or `<type>:<id>#<relation>`.
 */
export function formatSubjectReference(subject: ISubjectReference): string {
  return `${subject.type}:${subject.id}${subject.relation === undefined ? "" : `#${subject.relation}`}`;
}
