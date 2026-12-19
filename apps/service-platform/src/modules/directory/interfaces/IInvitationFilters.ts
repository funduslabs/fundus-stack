/**
 * The filters of `GET /organization/invitations`; an empty list matches all.
 */
export interface IInvitationFilters {
  /** `filter[status]`, the status as shown (`expired` for pending ones past their expiry). */
  readonly statuses: readonly string[];
  /** `filter[email]`, lower case. */
  readonly emails: readonly string[];
}
