/**
 * Input of `findTenantBySlug`.
 */
export interface FindTenantBySlugInput {
  /** The subdomain label of the request host. */
  readonly slug: string;
}
