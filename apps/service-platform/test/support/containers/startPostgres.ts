import { GenericContainer, Wait } from "testcontainers";
import type { PostgresEndpoint } from "../interfaces/PostgresEndpoint.ts";
import type { StartedContainer } from "../interfaces/StartedContainer.ts";
import { postgresUrl } from "../postgresUrl.ts";
import { containerImages } from "./containerImages.ts";

/** Port PostgreSQL listens on inside the container. */
const POSTGRES_PORT = 5432;

/** The roles of the test PostgreSQL. */
const ROLES = {
  superuser: { user: "postgres", password: "postgres" },
  owner: { user: "platform_owner", password: "platform_owner" },
  application: { user: "platform_app", password: "platform_app" },
} as const;

/**
 * Starts PostgreSQL with an empty `platform` database and the two roles an
 * operator creates for the service: the owner, which may create schemas in
 * the database, and the application role, a plain login role. The service
 * creates its schema, runs its migrations and grants the application role
 * its rights at start.
 */
export async function startPostgres(): Promise<StartedContainer<PostgresEndpoint>> {
  const database = "platform";
  const initScript = [
    `create role ${ROLES.owner.user} login password '${ROLES.owner.password}';`,
    `create role ${ROLES.application.user} login password '${ROLES.application.password}';`,
    `grant create on database ${database} to ${ROLES.owner.user};`,
  ].join("\n");
  const container = await new GenericContainer(containerImages.postgres)
    .withEnvironment({
      POSTGRES_USER: ROLES.superuser.user,
      POSTGRES_PASSWORD: ROLES.superuser.password,
      POSTGRES_DB: database,
    })
    .withCopyContentToContainer([{ content: initScript, target: "/docker-entrypoint-initdb.d/10-roles.sql" }])
    .withExposedPorts(POSTGRES_PORT)
    .withTmpFs({ "/var/lib/postgresql": "rw" })
    .withWaitStrategy(Wait.forLogMessage(/database system is ready to accept connections/, 2))
    .start();
  const host = container.getHost();
  const port = container.getMappedPort(POSTGRES_PORT);
  const endpoint = { host, port, database, ...ROLES };
  return { container, endpoint: { ...endpoint, url: postgresUrl({ endpoint, role: ROLES.superuser }) } };
}
