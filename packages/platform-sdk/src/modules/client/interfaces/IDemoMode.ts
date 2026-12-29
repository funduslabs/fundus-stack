/** Whether the organisation is a demo with features switched off (`demo-modes`). */
export interface IDemoMode {
  /** The id of the organisation. */
  readonly id: string;
  /** Whether the features that are off in demos are off here; `false` for every tenant that is no demo. */
  readonly isActive: boolean;
  /** The features that are off, `<slug>.<name>`; empty when the mode is not active. */
  readonly offFeatures: readonly string[];
  /** Where people ask about a feature that is off; absent when the installation names no address or the mode is not active. */
  readonly contactUrl?: string;
  /** Whether the installation wants to know when somebody opens `contactUrl`; absent when it does not. */
  readonly isContactReported?: boolean;
  /**
   * When the demo was handed over to its owner, in ISO 8601; it never changes. Absent when the platform does not know
   * it or is older than this member, before the hand-over, and when the mode is not active.
   */
  readonly handedOverAt?: string;
  /**
   * How many real people have ever got an account in the demo, deleted ones included; it never falls. Absent when the
   * platform does not know it or is older than this member, and when the mode is not active.
   */
  readonly peopleCount?: number;
}
