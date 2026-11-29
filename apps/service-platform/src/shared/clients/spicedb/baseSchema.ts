/**
 * The platform's base SpiceDB schema (ADR G-0011 §7.2), written at start.
 * Every resource definition has `relation tenant: tenant`, and every
 * permission of a resource ends with `& tenant->member` (§7.4.6).
 *
 * The platform permissions of a tenant (`platform.manage_users` is
 * `platform_manage_users`) are held by the owners for now and
 * `platform_view_directory` by every member, the built-in `member` role;
 * the access module replaces them with role and permission assignments
 * (FUN-23). Product fragments (`<namespace>/…`) are composed in by the
 * registry.
 */
export const baseSchema = `
/** A tenant; its members are every active user and service account, its owners hold every permission. */
definition tenant {
  relation member: user | service_account
  relation owner: user

  /** See the organization's users and teams (built-in role member). */
  permission platform_view_directory = member
  /** Change the organization's name, locale and settings. */
  permission platform_manage_organization = owner & member
  /** Change, deactivate and delete users. */
  permission platform_manage_users = owner & member
  /** Manage the organization's webhook subscriptions. */
  permission platform_manage_webhooks = owner & member
}

/** A user of one tenant; self is the user itself, which may always see itself. */
definition user {
  relation tenant: tenant
  relation self: user

  /** Read the user. */
  permission view = (self + tenant->platform_view_directory) & tenant->member
  /** Change, deactivate or reactivate the user. */
  permission manage = tenant->platform_manage_users & tenant->member
}

/** A service account of one tenant. */
definition service_account {
  relation tenant: tenant
}

/** A team of one tenant. */
definition team {
  relation tenant: tenant
  relation member: user | service_account
  relation parent: team
}

/** A product configured for the installation, enabled per tenant. */
definition product {
  relation tenant: tenant
}
`;
