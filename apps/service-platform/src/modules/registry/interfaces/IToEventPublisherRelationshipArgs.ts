/**
 * Names a service account of a tenant.
 */
export interface IToEventPublisherRelationshipArgs {
  /** The tenant. */
  readonly tenantId: string;
  /** Id of the service account, the slug for a service of the installation. */
  readonly serviceAccountId: string;
}
