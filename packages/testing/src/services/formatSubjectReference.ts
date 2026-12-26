import type { ISubjectReference } from "@fundusstack/server-sdk/spicedb";

/**
 * Writes a subject or object reference as `<type>:<id>` or `<type>:<id>#<relation>`.
 *
 * @param subject - The reference to write; its relation, if any, follows a `#`.
 * @returns The reference as text.
 */
export function formatSubjectReference(subject: ISubjectReference): string {
  return `${subject.type}:${subject.id}${subject.relation === undefined ? "" : `#${subject.relation}`}`;
}
