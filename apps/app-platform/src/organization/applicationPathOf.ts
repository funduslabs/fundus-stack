/**
 * The path of an application in the platform API.
 *
 * @param id The client id of the application.
 * @returns `/api/platform/v1/organization/applications/{id}`.
 */
export function applicationPathOf(id: string): string {
  return `/api/platform/v1/organization/applications/${encodeURIComponent(id)}`;
}
