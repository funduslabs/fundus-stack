/**
 * A self-hosted installation a scenario starts: its `platform.setup`.
 */
export interface InstallationInput {
  /** How many replicas of the platform start at the same time. */
  readonly replicas: number;
  /** `setup.address`. */
  readonly address: string;
  /** `setup.organisation`. */
  readonly organisation: string;
  /** `setup.ownerEmail`. */
  readonly ownerEmail: string;
  /**
   * When given, the installation hands its mails to the scenario's stand-in
   * mail service (`standInMailServicePathOf`), which answers with this status
   * until the scenario sets another, and tries again every second at the latest.
   */
  readonly mailServiceStatus?: number;
  /** The slug of a test product the installation does not have. */
  readonly withoutProduct?: string;
  /** Whether the replicas started before keep running beside the new ones, as during a rollout. */
  readonly isRollout?: boolean;
}
