import type { IHostNavigationEntry } from "../interfaces/IHostNavigationEntry.ts";
import { MANAGE_APPLICATIONS } from "../organization/ApplicationsPage.tsx";
import { MANAGE_WEBHOOKS } from "../pages/webhooks/manageWebhooks.ts";
import { WEBHOOKS_PATH } from "../pages/webhooks/webhooksPath.ts";
import { CERTIFICATE_AUTHORITY_PATH } from "./CERTIFICATE_AUTHORITY_PATH.ts";
import { PLATFORM_PERMISSIONS } from "./PLATFORM_PERMISSIONS.ts";

/**
 * The sidebar entries of the host's own pages, in the order the sidebar and
 * the command menu list them; the user's own pages are in the user menu
 * instead. The organization's screens for teams, roles and permissions (ADR
 * G-0012 §6.6) show to holders of the permission that reads them; the API
 * decides every change. `platform.manage_services` is `MANAGE_SERVICES` of
 * the registry, which shared code does not import (policy 07 § 7.8 (5)).
 */
export const HOST_NAVIGATION = [
  { id: "home", group: "main", path: "/", icon: "layout-dashboard", label: "shell.home" },
  {
    id: "users",
    group: "organization",
    section: "directory",
    path: "/organization/users",
    icon: "users",
    label: "users.title",
    permission: PLATFORM_PERMISSIONS.viewDirectory,
  },
  {
    id: "teams",
    group: "organization",
    section: "directory",
    path: "/organization/teams",
    icon: "network",
    label: "orgAccess.teams.title",
    permission: PLATFORM_PERMISSIONS.viewDirectory,
  },
  {
    id: "roles",
    group: "organization",
    section: "access",
    path: "/organization/roles",
    icon: "shield",
    label: "orgAccess.roles.title",
    permission: PLATFORM_PERMISSIONS.viewAccess,
  },
  {
    id: "permissions",
    group: "organization",
    section: "access",
    path: "/organization/permissions",
    icon: "key",
    label: "orgAccess.permissions.title",
    permission: PLATFORM_PERMISSIONS.viewAccess,
  },
  {
    id: "service-accounts",
    group: "organization",
    section: "directory",
    path: "/organization/service-accounts",
    icon: "bot",
    label: "serviceAccounts.title",
    permission: "platform.manage_service_accounts",
  },
  {
    id: "organization-settings",
    group: "organization",
    section: "settings",
    path: "/organization/settings",
    icon: "building",
    label: "organization.title",
    permission: "platform.manage_organization",
  },
  {
    id: "products",
    group: "organization",
    section: "settings",
    path: "/organization/products",
    icon: "package",
    label: "shell.products",
    permission: "platform.manage_organization",
  },
  {
    id: "applications",
    group: "organization",
    section: "integrations",
    path: "/organization/applications",
    icon: "app-window",
    label: "shell.applications",
    permission: MANAGE_APPLICATIONS,
  },
  {
    id: "customer-services",
    group: "organization",
    section: "integrations",
    path: "/organization/customer-services",
    icon: "server",
    label: "shell.customerServices",
    permission: "platform.manage_services",
  },
  {
    id: "certificate-authority",
    group: "organization",
    section: "integrations",
    path: CERTIFICATE_AUTHORITY_PATH,
    icon: "shield-check",
    label: "shell.certificateAuthority",
    // Whoever configures the server of a customer service or customer module.
    anyPermission: ["platform.manage_services", "platform.manage_modules"],
  },
  {
    id: "webhooks",
    group: "organization",
    section: "integrations",
    path: WEBHOOKS_PATH,
    icon: "webhook",
    label: "webhooks.title",
    permission: MANAGE_WEBHOOKS,
  },
] as const satisfies readonly IHostNavigationEntry[];
