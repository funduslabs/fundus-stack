import type { ISubjectReference } from "@fundusstack/authz";
import type { IToAssigneeSubjectArgs } from "../interfaces/IToAssigneeSubjectArgs.ts";

/**
 * The SpiceDB subject an assignment reaches: the user or service account,
 * or the members of a team (`team#member`), with its subteams
 * `team#all_members`.
 */
export function toAssigneeSubject(input: IToAssigneeSubjectArgs): ISubjectReference {
  const { subject } = input;
  if (subject.type !== "team") return { type: subject.type, id: subject.id };
  return { type: "team", id: subject.id, relation: input.shouldIncludeSubteams ? "all_members" : "member" };
}
