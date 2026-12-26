import type { ISubjectReference } from "@fundusstack/server-sdk/spicedb";

/**
 * Writes a subject the way the authorisation API shows it:
 * `<type>:<id>` or `<type>:<id>#<relation>`.
 *
 * @param subject - The object, with the relation of a subject set if it has one.
 * @returns The reference as text.
 */
export function formatSubjectReference(subject: ISubjectReference): string {
  return `${subject.type}:${subject.id}${subject.relation === undefined ? "" : `#${subject.relation}`}`;
}
