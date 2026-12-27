/** What `useLeaveGuard` knows about a navigation that would lose changes. */
export interface ILeaveGuard {
  /** Whether a navigation waits for the user's decision. */
  readonly isAsking: boolean;
  /** Stays on the page. */
  readonly stay: () => void;
  /** Saves the changes, then leaves; stays if they were not saved. */
  readonly saveAndLeave: () => void;
}
