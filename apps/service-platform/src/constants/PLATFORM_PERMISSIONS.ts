import type { IPlatformPermissionDefinition } from "../interfaces/IPlatformPermissionDefinition.ts";

/**
 * The platform's own permissions, the `platform` part of
 * the permission catalogue. Each is a tenant-wide boolean right and a
 * permission of the SpiceDB `tenant` definition (`platform.manage_users` is
 * `tenant#platform_manage_users`). Built-in roles: `owner` and `admin`
 * hold the ones marked `admin`, `member` the ones marked `member`; those
 * marked neither only `owner` holds until a tenant assigns them. Enabling products has no permission:
 * only operators enable and disable them.
 */
export const PLATFORM_PERMISSIONS = [
  {
    id: "platform.view_directory",
    name: "View the directory",
    description: "See the organization, its users and teams, its products and the permission catalogue.",
    roles: ["admin", "member"],
  },
  {
    id: "platform.manage_organization",
    name: "Manage the organization",
    description: "Change the organization's name, locale and settings.",
    roles: ["admin"],
  },
  {
    id: "platform.manage_users",
    name: "Manage users",
    description: "Invite, change, deactivate users and reset their authenticator apps.",
    roles: ["admin"],
  },
  {
    id: "platform.manage_teams",
    name: "Manage teams",
    description: "Create, change and delete teams and their members.",
    roles: ["admin"],
  },
  {
    id: "platform.view_access",
    name: "View access",
    description: "See roles, permission assignments and the relationships of the organization.",
    roles: ["admin"],
  },
  {
    id: "platform.manage_access",
    name: "Manage access",
    description: "Create and change roles and give roles and permissions one holds.",
    roles: ["admin"],
  },
  {
    id: "platform.manage_service_accounts",
    name: "Manage service accounts",
    description: "Create, change and delete service accounts and their tokens.",
    roles: ["admin"],
  },
  {
    id: "platform.manage_applications",
    name: "Manage applications",
    description: "Block and unblock the OAuth applications of the organization.",
    roles: ["admin"],
  },
  {
    id: "platform.manage_webhooks",
    name: "Manage webhooks",
    description: "Manage the organization's webhook subscriptions and deliveries.",
    roles: ["admin"],
  },
  {
    id: "platform.manage_identity_providers",
    name: "Manage identity providers",
    description: "Add, change and remove the identity providers users sign in with (single sign-on).",
    roles: ["admin"],
  },
  {
    id: "platform.manage_secrets",
    name: "Manage secrets",
    description:
      "Manage every folder of the secret store, its secrets and rights. Seeing values needs the right to reveal them.",
    roles: ["admin"],
  },
  {
    id: "platform.manage_modules",
    name: "Manage modules",
    description: "Register, change and remove modules, which run code in the platform's user interface.",
    roles: [],
  },
  {
    id: "platform.develop_modules",
    name: "Develop modules",
    description: "Run a local module inside the organization.",
    roles: [],
  },
  {
    id: "platform.manage_services",
    name: "Manage services",
    description: "Register and manage customer services.",
    roles: [],
  },
] as const satisfies readonly IPlatformPermissionDefinition[];
