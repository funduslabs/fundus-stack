import type { IHostNavigationEntry } from "../interfaces/IHostNavigationEntry.ts";
import { CERTIFICATE_AUTHORITY_PATH } from "./CERTIFICATE_AUTHORITY_PATH.ts";
import { IDENTITY_PROVIDERS_PATH } from "./IDENTITY_PROVIDERS_PATH.ts";
import { PRODUCT_SETTINGS_PATH } from "./PRODUCT_SETTINGS_PATH.ts";
import { SECRET_SOURCES_PATH } from "./SECRET_SOURCES_PATH.ts";
import { SECRETS_PATH } from "./SECRETS_PATH.ts";
import { SUPPORT_PATH } from "./SUPPORT_PATH.ts";
import { WEBHOOKS_PATH } from "./WEBHOOKS_PATH.ts";

/**
 * The sidebar entries of the host's own pages, in the order the sidebar and
 * the command menu list them; the user's own pages are in the user menu
 * instead. The organization's screens for teams, roles and permissions (ADR
 * G-0012 §6.6) show to holders of the permission that reads them; the API
 * decides every change.
 */
export const HOST_NAVIGATION = [
  { id: "home", group: "main", path: "/", icon: "layout-dashboard", label: "shell.home" },
  // For everybody: who may see which secret is decided per folder, not by a tenant-wide permission.
  { id: "secrets", group: "main", path: SECRETS_PATH, icon: "key", label: "shell.secrets" },
  {
    id: "secret-sources",
    group: "main",
    path: SECRET_SOURCES_PATH,
    icon: "database",
    label: "shell.secretSources",
    permission: "platform.manage_secrets",
  },
  {
    id: "users",
    group: "organization",
    section: "directory",
    path: "/organization/users",
    icon: "users",
    label: "users.title",
    count: "users",
    permission: "platform.view_directory",
  },
  {
    id: "teams",
    group: "organization",
    section: "directory",
    path: "/organization/teams",
    icon: "network",
    label: "orgAccess.teams.title",
    count: "teams",
    permission: "platform.view_directory",
  },
  {
    id: "roles",
    group: "organization",
    section: "access",
    path: "/organization/roles",
    icon: "shield",
    label: "orgAccess.roles.title",
    permission: "platform.view_access",
  },
  {
    id: "permissions",
    group: "organization",
    section: "access",
    path: "/organization/permissions",
    icon: "key",
    label: "orgAccess.permissions.title",
    permission: "platform.view_access",
  },
  {
    id: "identity-providers",
    group: "organization",
    section: "access",
    path: IDENTITY_PROVIDERS_PATH,
    icon: "lock",
    label: "identityProviders.title",
    permission: "platform.manage_identity_providers",
  },
  {
    id: "service-accounts",
    group: "organization",
    section: "directory",
    path: "/organization/service-accounts",
    icon: "bot",
    label: "serviceAccounts.title",
    count: "serviceAccounts",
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
  // For whom each product decides: a section that needs a permission sets `isEnabled`.
  {
    id: "product-settings",
    group: "organization",
    section: "settings",
    path: PRODUCT_SETTINGS_PATH,
    icon: "settings",
    label: "shell.productSettings",
    children: "productSettings",
  },
  {
    id: "products",
    group: "organization",
    section: "platform",
    path: "/organization/products",
    icon: "package",
    label: "shell.fundusProducts",
    count: "products",
    permission: "platform.manage_organization",
  },
  {
    id: "support",
    group: "organization",
    section: "platform",
    path: SUPPORT_PATH,
    icon: "message-square",
    label: "shell.support",
    permission: "platform.manage_organization",
  },
  {
    id: "applications",
    group: "organization",
    section: "integrations",
    path: "/organization/applications",
    icon: "app-window",
    label: "shell.applications",
    permission: "platform.manage_applications",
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
    id: "modules",
    group: "organization",
    section: "integrations",
    path: "/organization/modules",
    icon: "puzzle",
    label: "shell.modules",
    permission: "platform.manage_modules",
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
    permission: "platform.manage_webhooks",
  },
] as const satisfies readonly IHostNavigationEntry[];
