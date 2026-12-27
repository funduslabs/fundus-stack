import { ASSIGNEE_TYPES } from "../constants/ASSIGNEE_TYPES.ts";

/**
 * The definitions of the base schema for customer services, the same in
 * every tenant: their permissions as data (`customer_permission`) and their
 * resources (`customer_resource`), each object named by its tenant.
 *
 * @returns The definitions in the SpiceDB schema language.
 */
export function customerServiceDefinitions(): string {
  return `/**
 * A permission that a customer service of one tenant declares, \`<tenant>/<slug>/<name>\` (\`x-invoices.approve\`):
 * data instead of a permission of \`tenant\`, which is the same in every tenant.
 */
definition customer_permission {
  relation tenant: tenant
  /** Whoever was given the permission directly. */
  relation assignee: ${ASSIGNEE_TYPES}
  /** The roles that contain the permission. */
  relation role: role

  /** The owners, the assignees and the assignees of the roles, while they are members of the tenant. */
  permission held = (tenant->owner + assignee + role->assignee) & tenant->member
}

/**
 * A resource of a customer service of one tenant, \`<tenant>/<slug>/<kind>/<id>\` (\`x-invoices/invoice:42\`):
 * one definition for every customer service, with inheritance from its parent.
 */
definition customer_resource {
  relation tenant: tenant
  relation parent: customer_resource
  relation owner: ${ASSIGNEE_TYPES}
  relation editor: ${ASSIGNEE_TYPES}
  relation viewer: ${ASSIGNEE_TYPES}

  /** Change who may use the resource: its owners and those who manage its parent. */
  permission manage = (owner + parent->manage) & tenant->member
  /** Change the resource: its owners and editors, and those who edit its parent. */
  permission edit = (owner + editor + parent->edit) & tenant->member
  /** Read the resource: everyone who may edit it, its viewers, and those who view its parent. */
  permission view = (owner + editor + viewer + parent->view) & tenant->member
}`;
}
