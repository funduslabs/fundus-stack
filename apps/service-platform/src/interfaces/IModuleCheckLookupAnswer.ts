/**
 * What `service-gateway` looks up to serve a customer module for its checks
 * in the administration, active or switched off.
 */
export interface IModuleCheckLookupAnswer {
  /** Every customer module of the tenant in the order of its registration. */
  readonly modules: readonly {
    /** Slug, `x-…`. */
    readonly slug: string;
    /** Base URL of the module's server. */
    readonly url: string;
  }[];
}
