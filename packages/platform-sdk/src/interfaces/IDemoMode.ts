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
}
