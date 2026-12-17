/** Asks the user for a new proof of identity before a sensitive change. */
export interface IStepUp {
  /** @returns `true` once the session is confirmed, `false` when the user cancelled. */
  (): Promise<boolean>;
}
