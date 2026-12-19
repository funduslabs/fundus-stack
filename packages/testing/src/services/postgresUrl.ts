import type { IPostgresUrlArgs } from "../interfaces/IPostgresUrlArgs.ts";

/**
 * The connection URL of a role and database of the test PostgreSQL.
 */
export function postgresUrl(input: IPostgresUrlArgs): string {
  const { endpoint, role } = input;
  const credentials = `${encodeURIComponent(role.user)}:${encodeURIComponent(role.password)}`;
  return `postgres://${credentials}@${endpoint.host}:${endpoint.port}/${encodeURIComponent(input.database ?? endpoint.database)}`;
}
