import type { IOrganizationResource } from "./IOrganizationResource.ts";

/** A resource read for changing it: the resource and its `ETag` for `If-Match`. */
export interface IEditableResource<TAttributes> {
  /** The resource. */
  readonly resource: IOrganizationResource<TAttributes>;
  /** Its `ETag`, if the platform sent one. */
  readonly etag: string | undefined;
}
