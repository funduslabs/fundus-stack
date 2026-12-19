/**
 * Names the resources of one type the request's principal may use with a
 * permission.
 */
export interface ILookupPermittedIdsArgs {
  /** SpiceDB object type, e.g. `user`. */
  readonly resourceType: string;
  /** A permission of that definition, e.g. `view`. */
  readonly permission: string;
}
