import type { SchemaInput } from "./interfaces/SchemaInput.ts";
import type { SchemaPermission } from "./interfaces/SchemaPermission.ts";
import { spiceDbPermissionNameOf } from "./spiceDbPermissionNameOf.ts";

/** Who can be given a role or permission: users, service accounts and the members of a team, with or without its subteams. */
const ASSIGNEE_TYPES = "user | service_account | team#member | team#all_members";

/**
 * Composes the SpiceDB schema (ADR G-0011 §7.2, ADR G-0012 §6.6) the
 * platform writes at start and whenever the products' manifests change:
 * the base schema with one permission of the `tenant` per permission of
 * the catalogue, then the products' fragments (`<namespace>/…`). Every
 * resource definition has `relation tenant: tenant`, and every permission
 * of a resource ends with `& tenant->member` (§7.4.6). The fragments are
 * taken as they are; check each with `schemaFragmentProblemOf` first.
 *
 * Roles and permissions are additive: a permission of a tenant is held by
 * its owners (the built-in role `owner`), by whoever was given it directly
 * (`assigned_<permission>`), and by the assignees of every role of the
 * tenant that contains it (`role#<permission>` holds the wildcards
 * `user:*` and `service_account:*`). The built-in role `member` has the
 * assignee `user:*`, so every active user holds it. Assigned to a team, a
 * role or permission reaches `team#member`, or with subteams
 * `team#all_members`. A product's permissions hold only while the product is
 * enabled for the tenant: `enabled_<namespace>` then points to the product,
 * whose `principal` is every user and service account. The permissions of
 * services (`platform_write_relationships` and the others on `service`) are
 * no permissions of the catalogue, so no tenant can give them to anyone:
 * they hold for the service accounts the platform writes to `service`, and,
 * only to deliver events, to `event_publisher` (the accounts of customer
 * services). A service writes only the namespaces whose `product_namespace`
 * names it as `writer`. A permission a customer service of a tenant declares
 * (`x-invoices.approve`) is data, not schema, so the schema stays the same for
 * every tenant: an object of `customer_permission`, held by the owners of the
 * tenant, whoever was given it directly (`assignee`) and the assignees of the
 * roles that contain it (`role`). The operators of the
 * installation are no members of a tenant: each is an `operator` that is a
 * `member` of the one `installation`, which gives it the permission
 * `operator`. A `delegation` lets the service account of a service act for a
 * user outside a request (policy § 9.7 (2)): its `delegate` expires with
 * it, and it holds only while the user and the service are members of the
 * tenant, only for the receivers it names.
 */
export function composeSchema(input: SchemaInput): string {
  const permissionNames = input.permissions.map((permission) => spiceDbPermissionNameOf(permission.id));
  const namespaces = [...new Set(input.products.map((product) => product.namespace))];
  const base = `use expiration

/** A tenant; its members are every active user and service account, its owners hold every permission. */
definition tenant {
  relation member: user | service_account
  relation owner: ${ASSIGNEE_TYPES}
  relation role: role
  /** The service accounts of the services of the installation, each a service of every tenant. */
  relation service: service_account
  /** The service accounts of the tenant's customer services, which only deliver events. */
  relation event_publisher: service_account
${namespaces.map((namespace) => `  relation enabled_${namespace}: product`).join("\n")}
${permissionNames.map((name) => `  relation assigned_${name}: ${ASSIGNEE_TYPES}`).join("\n")}

  /** An active holder of the built-in role owner. */
  permission is_owner = owner & member
  /** Ask what another subject may do: whoever may view access, and a service while the tenant has it enabled. */
  permission platform_check_access = platform_view_access + (service & member)
  /** Read relationships: whoever may view access, and every service, which reads only its namespaces. */
  permission platform_read_relationships = platform_view_access + service
  /** Write and delete relationships, only services, each only in its namespaces. */
  permission platform_write_relationships = service
  /** Deliver events, only services and customer services. */
  permission platform_publish_events = service + event_publisher
${input.permissions.map((permission) => tenantPermissionOf(permission)).join("\n")}
}

/** The namespace of a product's definitions (\`<namespace>/…\`); writer is the service account that writes them. */
definition product_namespace {
  relation writer: service_account

  /** Write, read and delete the relationships of the definitions of the namespace. */
  permission write = writer
}

/** A role of one tenant: a named set of permissions and the subjects it is assigned to. */
definition role {
  relation tenant: tenant
  relation assignee: user | user:* | ${ASSIGNEE_TYPES.replace("user | ", "")}
${permissionNames.map((name) => `  relation ${name}: user:* | service_account:*`).join("\n")}

${permissionNames.map((name) => `  permission grants_${name} = ${name} & assignee`).join("\n")}
}

/**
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
  /** Revoke the user's sessions: the user itself and its admins. */
  permission manage_credentials = (self + tenant->platform_manage_users) & tenant->member
}

/** A service account of one tenant; self is the account itself, which may always see itself. */
definition service_account {
  relation tenant: tenant
  relation self: service_account

  /** Read the service account. */
  permission view = (self + tenant->platform_view_directory) & tenant->member
  /** Change, suspend or delete the service account and manage its client secrets and public keys. */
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

/**
 * A user's delegation to the service account of a service of the installation, which may then get a JWT for the
 * user outside a request (jwt-bearer grant) until the delegation expires, for each receiver it names.
 */
definition delegation {
  relation tenant: tenant
  relation delegator: user
  relation delegate: service_account with expiration
  /** The service accounts of the services the delegate may call for the delegator (\`platform\` for the platform). */
  relation receiver: service_account

  /** The delegate may act for the delegator, until the delegation expires and while it is a member of the tenant. */
  permission act = delegate & tenant->member
  /** The delegator is still a member of the tenant. */
  permission delegator_active = delegator & tenant->member
  /** The receiver is one the delegate may call for the delegator. */
  permission reach = receiver
}

/** A product of the installation; principal is every user and service account, reached while a tenant has it enabled. */
definition product {
  relation principal: user:* | service_account:*
}

/** An operator of the installation: a person who runs it, listed in its configuration and in no tenant. */
definition operator {}

/** The installation itself, the one object of its definition; its operators hold the permission operator. */
definition installation {
  /** An operator that is listed in the configuration of the installation. */
  relation member: operator

  /** Manage the tenants of the installation and the products enabled for them. */
  permission operator = member
}
`;
  const fragments = input.products.map((product) => product.fragment.trim()).filter((text) => text !== "");
  return [base, ...fragments].join("\n\n");
}

/** The `tenant` permission of a catalogue permission, gated by the product being enabled for product permissions. */
function tenantPermissionOf(permission: SchemaPermission): string {
  const name = spiceDbPermissionNameOf(permission.id);
  const held = `(owner + assigned_${name} + role->grants_${name}) & member`;
  return permission.namespace === "platform"
    ? `  permission ${name} = ${held}`
    : `  permission ${name} = ${held} & enabled_${spiceDbPermissionNameOf(permission.namespace)}->principal`;
}
