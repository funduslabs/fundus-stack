/** Whether the product is enabled for one organisation of the fake platform. */
export interface ISetProductEnabledArgs {
  /** The tenant id of the organisation. */
  readonly tenantId: string;
  /** Whether the product is enabled for it. */
  readonly isEnabled: boolean;
}
