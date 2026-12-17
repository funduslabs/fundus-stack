import { type AnyRoute, createRoute, type RouteComponent } from "@tanstack/react-router";
import type { HostPage } from "../router/hostPages.tsx";
import { PermissionPage } from "./permissions/PermissionPage.tsx";
import { PermissionsPage } from "./permissions/PermissionsPage.tsx";
import { RolePage } from "./roles/RolePage.tsx";
import { RolesPage } from "./roles/RolesPage.tsx";
import { TeamPage } from "./teams/TeamPage.tsx";
import { TeamsPage } from "./teams/TeamsPage.tsx";
import { PLATFORM_PERMISSIONS } from "../constants/PLATFORM_PERMISSIONS.ts";

/** A route factory for a page below the layout. */
function pageRoute(path: string, component: RouteComponent): (parentRoute: AnyRoute) => AnyRoute {
  return (parentRoute) => createRoute({ getParentRoute: () => parentRoute, path, component });
}

/**
 * The organisation screens for teams, roles and permissions (ADR G-0012
 * §6.6): teams as a tree with their members and access, roles with their
 * permissions and assignees, and the permission catalogue with who holds
 * each. The sidebar shows them to holders of the permission that reads
 * them; the API decides every change.
 */
export const organizationPages: readonly HostPage[] = [
  {
    createRoute: pageRoute("/organization/teams", TeamsPage),
    navigation: {
      id: "teams",
      group: "organization",
      section: "directory",
      path: "/organization/teams",
      icon: "network",
      label: (i18n) => i18n.t("orgAccess.teams.title"),
      permission: PLATFORM_PERMISSIONS.viewDirectory,
    },
  },
  { createRoute: pageRoute("/organization/teams/$teamId", TeamPage) },
  {
    createRoute: pageRoute("/organization/roles", RolesPage),
    navigation: {
      id: "roles",
      group: "organization",
      section: "access",
      path: "/organization/roles",
      icon: "shield",
      label: (i18n) => i18n.t("orgAccess.roles.title"),
      permission: PLATFORM_PERMISSIONS.viewAccess,
    },
  },
  { createRoute: pageRoute("/organization/roles/$roleId", RolePage) },
  {
    createRoute: pageRoute("/organization/permissions", PermissionsPage),
    navigation: {
      id: "permissions",
      group: "organization",
      section: "access",
      path: "/organization/permissions",
      icon: "key",
      label: (i18n) => i18n.t("orgAccess.permissions.title"),
      permission: PLATFORM_PERMISSIONS.viewAccess,
    },
  },
  { createRoute: pageRoute("/organization/permissions/$permissionId", PermissionPage) },
];
