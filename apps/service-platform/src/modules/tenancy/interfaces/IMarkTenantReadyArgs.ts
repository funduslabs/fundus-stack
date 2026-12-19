/**
 * The tenant to mark as ready.
 */
export interface IMarkTenantReadyArgs {
  /** The tenant. */
  readonly tenantId: string;
  /** Whether the tenant stays `setting_up` while its outbox still holds relationship changes. */
  readonly shouldWaitForRelationships: boolean;
}
