import type { FakeLicenseStatus } from "../fakePlatform/interfaces/FakeLicenseStatus.ts";

/**
 * An organisation a step creates.
 */
export interface OrganizationStepInput {
  /** Its name in the scenario. */
  readonly name: string;
  /** The product the step names; must be the one under test. */
  readonly product: string;
  /** The status of its license; none when absent. */
  readonly license?: FakeLicenseStatus;
}
