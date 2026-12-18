import type { ISubjectReference } from "@fundusstack/authz";

/**
 * Writes a subject the way the authorisation API shows it:
 * `<type>:<id>` or `<type>:<id>#<relation>`.
 */
export function formatSubjectReference(subject: ISubjectReference): string {
  return `${subject.type}:${subject.id}${subject.relation === undefined ? "" : `#${subject.relation}`}`;
}
