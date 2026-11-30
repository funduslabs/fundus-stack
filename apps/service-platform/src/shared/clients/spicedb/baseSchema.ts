import { platformPermissions } from "../../authorization/platformPermissions.ts";

/** SpiceDB names of the platform permissions: `platform.manage_users` is `platform_manage_users`. */
const permissionNames = platformPermissions.map((permission) => permission.id.replaceAll(".", "_"));

/** Who can be given a role or permission: users, service accounts and the members of a team, with or without its subteams. */
const ASSIGNEE_TYPES = "user | service_account | team#member | team#all_members";

/**
 * The platform's base SpiceDB schema (ADR G-0011 §7.2, ADR G-0012 §6.6),
 * written at start. Every resource definition has `relation tenant:
 * tenant`, and every permission of a resource ends with `& tenant->member`
 * (§7.4.6).
 *
 * Roles and permissions are additive: a platform permission of a tenant is
 * held by its owners (the built-in role `owner`), by whoever was given it
 * directly (`assigned_<permission>`), and by the assignees of every role of
 * the tenant that contains it (`role#<permission>` holds the wildcards
 * `user:*` and `service_account:*`). The built-in role `member` has the
 * assignee `user:*`, so every active user holds it. Assigned to a team, a
 * role or permission reaches `team#member`, or with subteams
 * `team#all_members`. Product fragments (`<namespace>/…`) are composed in
 * by the registry.
 */
export const baseSchema = `
/** A tenant; its members are every active user and service account, its owners hold every permission. */
definition tenant {
  relation member: user | service_account
  relation owner: ${ASSIGNEE_TYPES}
  relation role: role
${permissionNames.map((name) => `  relation assigned_${name}: ${ASSIGNEE_TYPES}`).join("\n")}

  /** An active holder of the built-in role owner. */
  permission is_owner = owner & member
${permissionNames
  .map((name) => `  permission ${name} = (owner + assigned_${name} + role->grants_${name}) & member`)
  .join("\n")}
}

/** A role of one tenant: a named set of permissions and the subjects it is assigned to. */
definition role {
  relation tenant: tenant
  relation assignee: user | user:* | ${ASSIGNEE_TYPES.replace("user | ", "")}
${permissionNames.map((name) => `  relation ${name}: user:* | service_account:*`).join("\n")}

${permissionNames.map((name) => `  permission grants_${name} = ${name} & assignee`).join("\n")}
}

/** A user of one tenant; self is the user itself, which may always see itself. */
definition user {
  relation tenant: tenant
  relation self: user

  /** Read the user. */
  permission view = (self + tenant->platform_view_directory) & tenant->member
  /** Change, deactivate or reactivate the user, reset its authenticator apps. */
  permission manage = tenant->platform_manage_users & tenant->member
  /** See the user's sessions and authenticator apps: the user itself and its admins. */
  permission view_credentials = (self + tenant->platform_manage_users) & tenant->member
  /** Revoke the user's sessions and tokens: the user itself and its admins. */
  permission manage_credentials = (self + tenant->platform_manage_users) & tenant->member
  /** Create personal access tokens: only the user itself, with platform.create_personal_access_token. */
  permission create_personal_access_token = self & tenant->platform_create_personal_access_token
}

/** A service account of one tenant; self is the account itself, which may always see itself. */
definition service_account {
  relation tenant: tenant
  relation self: service_account

  /** Read the service account. */
  permission view = (self + tenant->platform_view_directory) & tenant->member
  /** Change, suspend or delete the service account and manage its tokens. */
  permission manage = tenant->platform_manage_service_accounts & tenant->member
}

/** A team of one tenant; parent makes it a subteam, subteam is the same link seen from the parent. */
definition team {
  relation tenant: tenant
  relation member: user | service_account
  relation parent: team
  relation subteam: team

  /** The members of the team and of all its subteams, at any depth. */
  permission all_members = member + subteam->all_members
  /** Read the team and its members. */
  permission view = tenant->platform_view_directory & tenant->member
  /** Change or delete the team, add and remove its members. */
  permission manage = tenant->platform_manage_teams & tenant->member
}

/** A product configured for the installation, enabled per tenant. */
definition product {
  relation tenant: tenant
}
`;
