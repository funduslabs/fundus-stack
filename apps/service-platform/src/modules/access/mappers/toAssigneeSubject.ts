import type { SubjectReference } from "../../../shared/clients/spicedb/index.ts";
import type { AssigneeSubjectInput } from "../interfaces/AssigneeSubjectInput.ts";

/**
 * The SpiceDB subject an assignment reaches: the user or service account,
 * or the members of a team (`team#member`), with its subteams
 * `team#all_members`.
 */
export function toAssigneeSubject(input: AssigneeSubjectInput): SubjectReference {
  const { subject } = input;
  if (subject.type !== "team") return { type: subject.type, id: subject.id };
  return { type: "team", id: subject.id, relation: input.includeSubteams ? "all_members" : "member" };
}
