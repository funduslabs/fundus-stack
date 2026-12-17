/** The change `patchVersioned` sends. */
export interface IPatchVersionedArgs {
  /** The resource's path, e.g. `/api/platform/v1/organization/applications/app_1`. */
  readonly path: string;
  /** The resource type, `applications`. */
  readonly type: string;
  /** The id of the resource. */
  readonly id: string;
  /** The `ETag` of the state the user decided on. */
  readonly etag: string;
  /** The attributes to change. */
  readonly attributes: Readonly<Record<string, unknown>>;
}
