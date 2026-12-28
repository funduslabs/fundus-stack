/** The texts that differ between roles and permissions, by kind. */
export const ACCESS_KIND_TEXTS = {
  roles: {
    title: "grantsRolesTitle",
    description: "grantsRolesDescription",
    empty: "grantsRolesEmpty",
    assign: "grantsAssignRoles",
    assignTitle: "grantsAssignRolesTitle",
    selected: "grantsRolesSelected",
    search: "rolesSearch",
    assigned: "grantsAssignRolesDone",
    assignees: "assigneesRolesDescription",
  },
  permissions: {
    title: "grantsPermissionsTitle",
    description: "grantsPermissionsDescription",
    empty: "grantsPermissionsEmpty",
    assign: "grantsAssignPermissions",
    assignTitle: "grantsAssignPermissionsTitle",
    selected: "grantsPermissionsSelected",
    search: "permissionsSearch",
    assigned: "grantsAssignPermissionsDone",
    assignees: "assigneesPermissionsDescription",
  },
} as const;
