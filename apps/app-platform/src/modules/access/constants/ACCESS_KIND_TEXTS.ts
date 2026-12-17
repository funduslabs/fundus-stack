/** The texts that differ between roles and permissions, by kind. */
export const ACCESS_KIND_TEXTS = {
  roles: {
    title: "grantsRolesTitle",
    description: "grantsRolesDescription",
    empty: "grantsRolesEmpty",
    assign: "grantsAssignRoles",
    assignTitle: "grantsAssignRolesTitle",
    assigned: "grantsAssignRolesDone",
    assignees: "assigneesRolesDescription",
  },
  permissions: {
    title: "grantsPermissionsTitle",
    description: "grantsPermissionsDescription",
    empty: "grantsPermissionsEmpty",
    assign: "grantsAssignPermissions",
    assignTitle: "grantsAssignPermissionsTitle",
    assigned: "grantsAssignPermissionsDone",
    assignees: "assigneesPermissionsDescription",
  },
} as const;
