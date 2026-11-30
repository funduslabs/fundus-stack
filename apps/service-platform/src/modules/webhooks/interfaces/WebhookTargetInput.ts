/**
 * The members of a subscription document that say where deliveries go
 * and which events; absent members are not checked.
 */
export interface WebhookTargetInput {
  /** Endpoint URL. */
  readonly url?: string | undefined;
  /** Event types and patterns. */
  readonly eventTypes?: readonly string[] | undefined;
}
