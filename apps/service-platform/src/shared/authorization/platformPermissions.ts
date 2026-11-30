import type { PlatformPermissionDefinition } from "./interfaces/PlatformPermissionDefinition.ts";

/**
 * The platform's own permissions (ADR G-0012 §6.6), the `platform` part of
 * the permission catalogue. Each is a tenant-wide boolean right and a
 * permission of the SpiceDB `tenant` definition (`platform.manage_users` is
 * `tenant#platform_manage_users`). Built-in roles: `owner` holds all,
 * `admin` all but `manage_licenses`, `member` the ones marked `member`.
 */
export const platformPermissions = [
  {
    id: "platform.view_directory",
    name: "View the directory",
    description: "See the organization's users and teams.",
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
    id: "platform.manage_licenses",
    name: "Manage licenses",
    description: "Acquire, change and cancel product licenses.",
    roles: [],
  },
  {
    id: "platform.create_personal_access_token",
    name: "Create personal access tokens",
    description: "Create personal access tokens for oneself.",
    roles: ["admin", "member"],
  },
] as const satisfies readonly PlatformPermissionDefinition[];
