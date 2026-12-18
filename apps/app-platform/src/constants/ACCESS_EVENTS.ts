/**
 * Events after which the host checks access at once: enablement, module
 * and access changes, as far as the platform delivers them to this
 * session. Admins receive them for the changes they make themselves, so
 * the console changes only when the check sees that this user's access or
 * the tenant's modules changed.
 */
export const ACCESS_EVENTS = [
  "platform.product.*",
  "platform.customer_module.*",
  "platform.permission.assigned",
  "platform.permission.unassigned",
  "platform.role.assigned",
  "platform.role.unassigned",
  "platform.role.updated",
  "platform.role.deleted",
  "platform.team.member_added",
  "platform.team.member_removed",
] as const;
