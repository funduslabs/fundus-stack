/**
 * The filters of `GET /organization/invitations`; an empty list matches all.
 */
export interface InvitationFilters {
  /** `filter[status]`, the status as shown (`expired` for pending ones past their expiry). */
  readonly statuses: readonly string[];
  /** `filter[email]`, lower case. */
  readonly emails: readonly string[];
}
