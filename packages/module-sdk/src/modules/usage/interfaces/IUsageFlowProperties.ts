/** The properties of `flow_started`. */
export interface IUsageFlowProperties {
  /** The slug of the product the flow belongs to. */
  readonly product: string;
  /** The name of the flow, such as `invite_user`. */
  readonly flow: string;
}
