/**
 * The path of the applications a user authorised in the platform API.
 *
 * @param userId The id of the user.
 * @returns `/api/platform/v1/organization/users/{id}/applications`.
 */
export function authorizedApplicationsPathOf(userId: string): string {
  return `/api/platform/v1/organization/users/${encodeURIComponent(userId)}/applications`;
}
