/**
 * The event types a subscription asks for, in the tenant that subscribes.
 */
export interface IAssertEnabledEventTypesArgs {
  /** The subscribing tenant. */
  readonly tenantId: string;
  /** Event types and patterns of the subscription; absent when they do not change. */
  readonly eventTypes?: readonly string[] | undefined;
}
