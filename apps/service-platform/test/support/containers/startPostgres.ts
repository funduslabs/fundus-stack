import { GenericContainer, Wait } from "testcontainers";
import type { PostgresEndpoint } from "../interfaces/PostgresEndpoint.ts";
import type { StartedContainer } from "../interfaces/StartedContainer.ts";
import { containerImages } from "./containerImages.ts";

/** Port PostgreSQL listens on inside the container. */
const POSTGRES_PORT = 5432;

/**
 * Starts PostgreSQL with an empty `platform` database. The service owns its
 * schema and runs its migrations at start.
 */
export async function startPostgres(): Promise<StartedContainer<PostgresEndpoint>> {
  const user = "platform";
  const password = "platform";
  const database = "platform";
  const container = await new GenericContainer(containerImages.postgres)
    .withEnvironment({ POSTGRES_USER: user, POSTGRES_PASSWORD: password, POSTGRES_DB: database })
    .withExposedPorts(POSTGRES_PORT)
    .withTmpFs({ "/var/lib/postgresql": "rw" })
    .withWaitStrategy(Wait.forLogMessage(/database system is ready to accept connections/, 2))
    .start();
  const host = container.getHost();
  const port = container.getMappedPort(POSTGRES_PORT);
  return {
    container,
    endpoint: {
      host,
      port,
      user,
      password,
      database,
      url: `postgres://${user}:${password}@${host}:${port}/${database}`,
    },
  };
}
