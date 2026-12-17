import { type Relationship, spiceDbPermissionNameOf } from "@fundusstack/authz";
import { customerPermissionObjectOf } from "../../../shared/authorization/customerPermissionObjectOf.ts";
import type { AssignmentRelationshipInput } from "../interfaces/AssignmentRelationshipInput.ts";
import { toAssigneeSubject } from "./toAssigneeSubject.ts";

/**
 * The SpiceDB relationship of an assignment: `tenant#owner` for the
 * built-in `owner`, `role#assignee` for another role,
 * `tenant#assigned_<permission>` for a permission, and
 * `customer_permission:<object>#assignee` for a permission of a customer
 * service.
 */
export function toAssignmentRelationship(input: AssignmentRelationshipInput): Relationship {
  const { assignment } = input;
  const subject = toAssigneeSubject({
    subject: { type: assignment.subjectType, id: assignment.subjectId },
    includeSubteams: assignment.includeSubteams,
  });
  const tenant = { type: "tenant", id: assignment.tenantId };
  if (assignment.kind === "permission") {
    const customerPermission = customerPermissionObjectOf({
      tenantId: assignment.tenantId,
      permission: assignment.targetId,
    });
    if (customerPermission !== undefined)
      return { resource: customerPermission, relation: "assignee", subject };
    return {
      resource: tenant,
      relation: `assigned_${spiceDbPermissionNameOf(assignment.targetId)}`,
      subject,
    };
  }
  if (assignment.targetId === input.ownerRoleId) return { resource: tenant, relation: "owner", subject };
  return { resource: { type: "role", id: assignment.targetId }, relation: "assignee", subject };
}
