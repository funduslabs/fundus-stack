/** A resource of the organisation API as JSON:API returns it. */
export interface IOrganizationResource<TAttributes> {
  /** The resource type, e.g. `teams`. */
  readonly type: string;
  /** The id of the resource. */
  readonly id: string;
  /** Its attributes. */
  readonly attributes: TAttributes;
  /** Its relationships by name, with their linkage where the API includes it. */
  readonly relationships?: Readonly<
    Record<
      string,
      { readonly data?: { readonly type: string; readonly id: string } | null | readonly unknown[] }
    >
  >;
}
