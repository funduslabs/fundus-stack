/**
 * Reads the role name from a PostgreSQL connection URL.
 */
export function readRoleName(url: string): string {
  return decodeURIComponent(new URL(url).username);
}
