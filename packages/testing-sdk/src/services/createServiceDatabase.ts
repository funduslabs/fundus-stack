import type { IServiceDatabase } from "../interfaces/IServiceDatabase.ts";
import type { ICreateServiceDatabaseArgs } from "../interfaces/ICreateServiceDatabaseArgs.ts";
import { useDatabase } from "./useDatabase.ts";

/** A database name that is also safe as the start of the role names. */
const DATABASE_NAME_PATTERN = /^[a-z][a-z0-9_]{0,50}$/u;

/**
 * Creates a service's database and the two roles an operator creates for
 * it: the owner `<database>_owner`, which may create
 * schemas in the database and migrates, and the application role
 * `<database>_app`, a plain login role without `BYPASSRLS` that the
 * service serves with. Each role's password is its name. The name is
 * lowercase letters, digits and `_`; if a role cannot be created, e.g.
 * because it exists, the database and the roles it created are dropped. The service
 * creates its schema, runs its migrations and grants the application role
 * its rights itself.
 *
 * @param input - The superuser URL of the PostgreSQL and the name of the database.
 * @returns The database and its two roles; throws for an invalid name or a failed creation.
 */
export async function createServiceDatabase(input: ICreateServiceDatabaseArgs): Promise<IServiceDatabase> {
  const { database } = input;
  if (!DATABASE_NAME_PATTERN.test(database)) {
    throw new Error(`The database name ${database} must match ${DATABASE_NAME_PATTERN}.`);
  }
  const owner = { user: `${database}_owner`, password: `${database}_owner` };
  const application = { user: `${database}_app`, password: `${database}_app` };
  await useDatabase(input.url, async (sql) => {
    await sql.unsafe(`create database ${identifierOf(database)}`);
    const created: string[] = [];
    try {
      for (const role of [owner, application]) {
        await sql.unsafe(
          `create role ${identifierOf(role.user)} login nosuperuser nocreatedb nocreaterole nobypassrls password ${literalOf(role.password)}`,
        );
        created.push(role.user);
      }
      await sql.unsafe(`grant create on database ${identifierOf(database)} to ${identifierOf(owner.user)}`);
    } catch (error) {
      await sql.unsafe(`drop database ${identifierOf(database)} with (force)`);
      for (const user of created) await sql.unsafe(`drop role ${identifierOf(user)}`);
      throw error;
    }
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
