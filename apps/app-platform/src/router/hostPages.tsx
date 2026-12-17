import type { AnyRoute } from "@tanstack/react-router";
import { createRoute } from "@tanstack/react-router";
import type { HostI18n } from "../services/createHostI18n.ts";
import { ApplicationsPage, MANAGE_APPLICATIONS } from "../organization/ApplicationsPage.tsx";
import { ProductsPage } from "../organization/ProductsPage.tsx";
import { MyApplicationsPage } from "../pages/MyApplicationsPage.tsx";
import { organizationPages } from "../organization/organizationPages.tsx";
import { HomePage } from "../pages/HomePage.tsx";
import { ServiceAccountPage } from "../pages/serviceAccounts/ServiceAccountPage.tsx";
import { ServiceAccountsPage } from "../pages/serviceAccounts/ServiceAccountsPage.tsx";
import { OrganizationSettingsPage } from "../pages/organization/OrganizationSettingsPage.tsx";
import { UserPage } from "../pages/users/UserPage.tsx";
import { UsersPage } from "../pages/users/UsersPage.tsx";
import { webhookPages } from "../pages/webhooks/webhookPages.tsx";
import { CERTIFICATE_AUTHORITY_PATH } from "../constants/CERTIFICATE_AUTHORITY_PATH.ts";
import { MANAGE_SERVICES } from "../modules/registry/constants/MANAGE_SERVICES.ts";
import { certificateAuthorityRoute } from "../routes/certificateAuthorityRoute.tsx";
import { customerServiceRoute } from "../routes/customerServiceRoute.tsx";
import { customerServicesRoute } from "../routes/customerServicesRoute.tsx";
import { profileRoute } from "../routes/profileRoute.tsx";

/** Groups of the host's own pages in the sidebar. */
export type HostPageGroup = "main" | "organization";

/** The sections of the organization's pages, in the order the sidebar shows them. */
export const HOST_PAGE_SECTIONS = ["directory", "access", "integrations", "settings"] as const;

export type HostPageSection = (typeof HOST_PAGE_SECTIONS)[number];

/** The sidebar entry of a host page. */
export interface HostPageNavigation {
  readonly id: string;
  readonly group: HostPageGroup;
  /** Within the organization's pages, the section the entry is listed in. */
  readonly section?: HostPageSection;
  /** Absolute path, e.g. `/organization/users`. */
  readonly path: string;
  /** A name of the `@fundusstack/ui` icon set. */
  readonly icon: string;
  readonly label: (i18n: HostI18n) => string;
  /** A tenant-wide permission the entry needs (`platform.manage_users`); hiding only. */
  readonly permission?: string;
  /** Tenant-wide permissions of which the entry needs at least one; hiding only. */
  readonly anyPermission?: readonly string[];
}

/**
 * A page of the platform itself (home, and the organisation screens that
 * follow): a route below the host's layout and, optionally, its sidebar
 * entry. Pages of the platform load no remote and use `useHost()`.
 */
export interface HostPage {
  readonly createRoute: (parentRoute: AnyRoute) => AnyRoute;
  readonly navigation?: HostPageNavigation;
}

/**
 * The host's own pages. Further screens of the platform (users, teams,
 * products, webhooks, …) are added here; their paths must not be a product
 * slug, which the registry never configures for `organization` or `account`.
 */
export const hostPages: readonly HostPage[] = [
  {
    createRoute: (parentRoute) =>
      createRoute({ getParentRoute: () => parentRoute, path: "/", component: HomePage }),
    navigation: {
      id: "home",
      group: "main",
      path: "/",
      icon: "layout-dashboard",
      label: (i18n) => i18n.t("shell.home"),
    },
  },
  {
    createRoute: (parentRoute) =>
      createRoute({ getParentRoute: () => parentRoute, path: "organization/users", component: UsersPage }),
    navigation: {
      id: "users",
      group: "organization",
      section: "directory",
      path: "/organization/users",
      icon: "users",
      label: (i18n) => i18n.t("users.title"),
      permission: "platform.view_directory",
    },
  },
  {
    createRoute: (parentRoute) =>
      createRoute({
        getParentRoute: () => parentRoute,
        path: "organization/users/$userId",
        component: UserPage,
      }),
  },
  ...organizationPages,
  {
    createRoute: (parentRoute) =>
      createRoute({
        getParentRoute: () => parentRoute,
        path: "organization/service-accounts",
        component: ServiceAccountsPage,
      }),
    navigation: {
      id: "service-accounts",
      group: "organization",
      section: "directory",
      path: "/organization/service-accounts",
      icon: "bot",
      label: (i18n) => i18n.t("serviceAccounts.title"),
      permission: "platform.manage_service_accounts",
    },
  },
  {
    createRoute: (parentRoute) =>
      createRoute({
        getParentRoute: () => parentRoute,
        path: "organization/service-accounts/$serviceAccountId",
        component: ServiceAccountPage,
      }),
  },
  {
    createRoute: (parentRoute) =>
      createRoute({
        getParentRoute: () => parentRoute,
        path: "organization/settings",
        component: OrganizationSettingsPage,
      }),
    navigation: {
      id: "organization-settings",
      group: "organization",
      section: "settings",
      path: "/organization/settings",
      icon: "building",
      label: (i18n) => i18n.t("organization.title"),
      permission: "platform.manage_organization",
    },
  },
  {
    createRoute: (parentRoute) =>
      createRoute({
        getParentRoute: () => parentRoute,
        path: "organization/products",
        component: ProductsPage,
      }),
    navigation: {
      id: "products",
      group: "organization",
      section: "settings",
      path: "/organization/products",
      icon: "package",
      label: (i18n) => i18n.t("shell.products"),
      permission: "platform.manage_organization",
    },
  },
  {
    createRoute: (parentRoute) =>
      createRoute({
        getParentRoute: () => parentRoute,
        path: "organization/applications",
        component: ApplicationsPage,
      }),
    navigation: {
      id: "applications",
      group: "organization",
      section: "integrations",
      path: "/organization/applications",
      icon: "app-window",
      label: (i18n) => i18n.t("shell.applications"),
      permission: MANAGE_APPLICATIONS,
    },
  },
  {
    createRoute: customerServicesRoute,
    navigation: {
      id: "customer-services",
      group: "organization",
      section: "integrations",
      path: "/organization/customer-services",
      icon: "server",
      label: (i18n) => i18n.t("shell.customerServices"),
      permission: MANAGE_SERVICES,
    },
  },
  { createRoute: customerServiceRoute },
  {
    createRoute: certificateAuthorityRoute,
    navigation: {
      id: "certificate-authority",
      group: "organization",
      section: "integrations",
      path: CERTIFICATE_AUTHORITY_PATH,
      icon: "shield-check",
      label: (i18n) => i18n.t("shell.certificateAuthority"),
      // Whoever configures the server of a customer service or customer module.
      anyPermission: [MANAGE_SERVICES, "platform.manage_modules"],
    },
  },
  // In the user menu, not the sidebar: the user's own profile and applications.
  { createRoute: profileRoute },
  {
    createRoute: (parentRoute) =>
      createRoute({
        getParentRoute: () => parentRoute,
        path: "account/applications",
        component: MyApplicationsPage,
      }),
  },
  ...webhookPages,
];
