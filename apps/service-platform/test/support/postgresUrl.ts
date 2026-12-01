import type { PostgresUrlInput } from "./interfaces/PostgresUrlInput.ts";

/**
 * The connection URL of a role and database of the test PostgreSQL.
 */
export function postgresUrl(input: PostgresUrlInput): string {
  const { endpoint, role } = input;
  return `postgres://${role.user}:${role.password}@${endpoint.host}:${endpoint.port}/${input.database ?? endpoint.database}`;
}
