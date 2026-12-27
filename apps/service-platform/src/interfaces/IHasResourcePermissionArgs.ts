import type { IObjectReference } from "@fundusstack/server-sdk/spicedb";

/**
 * Names a permission of the request's principal on one resource.
 */
export interface IHasResourcePermissionArgs {
  /** The resource, e.g. `{ type: "user", id }`. */
  readonly resource: IObjectReference;
  /** A permission of its SpiceDB definition, e.g. `manage`. */
  readonly permission: string;
}
