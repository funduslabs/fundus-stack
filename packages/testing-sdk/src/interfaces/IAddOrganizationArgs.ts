/**
 * An organisation a step creates.
 */
export interface IAddOrganizationArgs {
  /** Its name in the scenario. */
  readonly name: string;
  /** The product the step names; must be the one under test. */
  readonly product: string;
  /** Whether the product is enabled for it; not enabled when absent. */
  readonly isEnabled?: boolean;
}
