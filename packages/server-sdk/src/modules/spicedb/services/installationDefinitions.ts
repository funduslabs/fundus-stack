/**
 * The definitions of the installation itself and of those who run it: its
 * operators, and the one service that manages its demos.
 *
 * @returns The definitions `operator` and `installation`.
 */
export function installationDefinitions(): string {
  return `/** An operator of the installation: a person who runs it, listed in its configuration and in no tenant. */
definition operator {}

/** The installation itself, the one object of its definition; its operators hold the permission operator. */
definition installation {
  /** An operator that is listed in the configuration of the installation. */
  relation member: operator
  /** The service account of the one service the configuration names for demos. */
  relation demo_manager: service_account

  /** Manage the tenants of the installation and the products enabled for them. */
  permission operator = member
  /** Manage the tenants that are marked as demos, and no other tenant. */
  permission manage_demos = demo_manager
}
`;
}
