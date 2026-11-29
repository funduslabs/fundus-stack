/**
 * The platform's base SpiceDB schema (ADR G-0011 §7.2), written at start.
 * Every resource definition has `relation tenant: tenant`, and every
 * permission of a resource ends with `& tenant->member` (§7.4.6). Roles,
 * permissions and product fragments (`<namespace>/…`) are added by the
 * modules that own them.
 */
export const baseSchema = `
/** A tenant; its members are every active user and service account, its owners hold every permission. */
definition tenant {
  relation member: user | service_account
  relation owner: user
}

/** A user of one tenant. */
definition user {
  relation tenant: tenant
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
