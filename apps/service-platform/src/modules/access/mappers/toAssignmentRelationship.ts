import { type Relationship, spiceDbPermissionNameOf } from "@fundusstack/authz";
import type { AssignmentRelationshipInput } from "../interfaces/AssignmentRelationshipInput.ts";
import { toAssigneeSubject } from "./toAssigneeSubject.ts";

/**
 * The SpiceDB relationship of an assignment: `tenant#owner` for the
 * built-in `owner`, `role#assignee` for another role, and
 * `tenant#assigned_<permission>` for a permission.
 */
export function toAssignmentRelationship(input: AssignmentRelationshipInput): Relationship {
  const { assignment } = input;
  const subject = toAssigneeSubject({
    subject: { type: assignment.subjectType, id: assignment.subjectId },
    includeSubteams: assignment.includeSubteams,
  });
  const tenant = { type: "tenant", id: assignment.tenantId };
  if (assignment.kind === "permission") {
    return {
      resource: tenant,
      relation: `assigned_${spiceDbPermissionNameOf(assignment.targetId)}`,
      subject,
    };
  }
  if (assignment.targetId === input.ownerRoleId) return { resource: tenant, relation: "owner", subject };
  return { resource: { type: "role", id: assignment.targetId }, relation: "assignee", subject };
}
