import type { IPostgresUrlArgs } from "../interfaces/IPostgresUrlArgs.ts";

/**
 * The connection URL of a role and database of the test PostgreSQL.
 *
 * @param input - The server's host, port and default database, the role to connect as, and another database if any.
 * @returns The `postgres://` URL, user, password and database percent-encoded.
 */
export function postgresUrl(input: IPostgresUrlArgs): string {
  const { endpoint, role } = input;
  const credentials = `${encodeURIComponent(role.user)}:${encodeURIComponent(role.password)}`;
  return `postgres://${credentials}@${endpoint.host}:${endpoint.port}/${encodeURIComponent(input.database ?? endpoint.database)}`;
}
