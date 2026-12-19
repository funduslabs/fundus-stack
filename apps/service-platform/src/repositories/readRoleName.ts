/**
 * Reads the role name from a PostgreSQL connection URL.
 *
 * @param url - The connection URL, whose user name is the role.
 * @returns The decoded role name.
 */
export function readRoleName(url: string): string {
  return decodeURIComponent(new URL(url).username);
}
