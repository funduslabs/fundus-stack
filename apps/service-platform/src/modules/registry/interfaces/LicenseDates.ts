/**
 * The dates of a license an operator may write, as sent.
 */
export interface LicenseDates {
  /** End of the trial; null clears it. */
  readonly trialEndsAt?: string | null | undefined;
  /** End of access; null clears it. */
  readonly endsAt?: string | null | undefined;
}
