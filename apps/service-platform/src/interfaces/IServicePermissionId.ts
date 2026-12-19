/**
 * A tenant-wide right of the services of the installation. It is no
 * permission of the catalogue, so nobody can be given it through a role or
 * an assignment: the SpiceDB schema grants it to the `service` accounts of
 * a tenant, and the reading ones also to holders of `platform.view_access`.
 */
export type IServicePermissionId =
  | "platform.check_access"
  | "platform.read_relationships"
  | "platform.write_relationships"
  | "platform.publish_events";
