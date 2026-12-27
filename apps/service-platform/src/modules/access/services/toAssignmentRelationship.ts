import { type IRelationship, spiceDbPermissionNameOf } from "@fundusstack/server-sdk/spicedb";
import { customerPermissionObjectOf } from "../../../services/customerPermissionObjectOf.ts";
import type { IToAssignmentRelationshipArgs } from "../interfaces/IToAssignmentRelationshipArgs.ts";
import { toAssigneeSubject } from "./toAssigneeSubject.ts";

/**
 * The SpiceDB relationship of an assignment: `tenant#owner` for the
 * built-in `owner`, `role#assignee` for another role,
 * `tenant#assigned_<permission>` for a permission, and
 * `customer_permission:<object>#assignee` for a permission of a customer
 * service.
 *
 * @param input - The assignment and the id of the tenant's built-in `owner` role, which maps to `tenant#owner`.
 * @returns The relationship that grants what the assignment gives.
 */
export function toAssignmentRelationship(input: IToAssignmentRelationshipArgs): IRelationship {
  const { assignment } = input;
  const subject = toAssigneeSubject({
    subject: { type: assignment.subjectType, id: assignment.subjectId },
    shouldIncludeSubteams: assignment.shouldIncludeSubteams,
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
