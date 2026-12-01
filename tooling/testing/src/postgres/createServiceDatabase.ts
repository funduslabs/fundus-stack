import type { ServiceDatabase } from "./interfaces/ServiceDatabase.ts";
import type { ServiceDatabaseInput } from "./interfaces/ServiceDatabaseInput.ts";
import { useDatabase } from "./useDatabase.ts";

/**
 * Creates a service's database and the two roles an operator creates for
 * it (ADR G-0011 §7.4.3): the owner `<database>_owner`, which may create
 * schemas in the database and migrates, and the application role
 * `<database>_app`, a plain login role without `BYPASSRLS` that the
 * service serves with. Each role's password is its name. The service
 * creates its schema, runs its migrations and grants the application role
 * its rights itself.
 */
export async function createServiceDatabase(input: ServiceDatabaseInput): Promise<ServiceDatabase> {
  const { database } = input;
  const owner = { user: `${database}_owner`, password: `${database}_owner` };
  const application = { user: `${database}_app`, password: `${database}_app` };
  await useDatabase(input.url, async (sql) => {
    for (const role of [owner, application]) {
      await sql.unsafe(
        `create role ${identifierOf(role.user)} login nosuperuser nocreatedb nocreaterole nobypassrls password ${literalOf(role.password)}`,
      );
    }
    await sql`create database ${sql(database)}`;
    await sql`grant create on database ${sql(database)} to ${sql(owner.user)}`;
  });
  return { database, owner, application };
}

/** A quoted SQL identifier. */
function identifierOf(name: string): string {
  return `"${name.replaceAll('"', '""')}"`;
}

/** A quoted SQL string literal. */
function literalOf(text: string): string {
  return `'${text.replaceAll("'", "''")}'`;
}
