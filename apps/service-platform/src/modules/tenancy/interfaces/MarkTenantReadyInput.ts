/**
 * The tenant to mark as ready.
 */
export interface MarkTenantReadyInput {
  /** The tenant. */
  readonly tenantId: string;
  /** Whether the tenant stays `setting_up` while its outbox still holds relationship changes. */
  readonly waitForRelationships: boolean;
}
