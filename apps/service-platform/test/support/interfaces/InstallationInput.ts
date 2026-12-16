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
  /** Whether the gateway has a way out and the platform sends webhook deliveries through it. */
  readonly hasWayOut?: boolean;
  /** The port of the SMTP server, when the scenario points the installation at one that is not there. */
  readonly smtpPort?: number;
}
