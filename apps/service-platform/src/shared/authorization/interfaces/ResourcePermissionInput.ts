import type { ObjectReference } from "../../clients/spicedb/index.ts";

/**
 * Names a permission of the request's principal on one resource.
 */
export interface ResourcePermissionInput {
  /** The resource, e.g. `{ type: "user", id: "usr_…" }`. */
  readonly resource: ObjectReference;
  /** A permission of its SpiceDB definition, e.g. `manage`. */
  readonly permission: string;
}
