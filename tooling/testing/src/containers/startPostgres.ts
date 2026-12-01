import { GenericContainer, Wait } from "testcontainers";
import type { PostgresEndpoint } from "../interfaces/PostgresEndpoint.ts";
import type { PostgresInput } from "../interfaces/PostgresInput.ts";
import type { StartedContainer } from "../interfaces/StartedContainer.ts";
import { createServiceDatabase } from "../postgres/createServiceDatabase.ts";
import { postgresUrl } from "../postgres/postgresUrl.ts";
import { containerImages } from "./containerImages.ts";

/** Port PostgreSQL listens on inside the container. */
const POSTGRES_PORT = 5432;

/** The superuser of the test PostgreSQL. */
const SUPERUSER = { user: "postgres", password: "postgres" } as const;

/**
 * Starts PostgreSQL on a tmpfs with an empty database for the service and
 * its owner and application roles (`createServiceDatabase`). More
 * databases, e.g. one per product next to the platform, are created with
 * `createServiceDatabase` on the endpoint's `url`.
 */
export async function startPostgres(input: PostgresInput): Promise<StartedContainer<PostgresEndpoint>> {
  const container = await new GenericContainer(input.image ?? containerImages.postgres)
    .withEnvironment({ POSTGRES_USER: SUPERUSER.user, POSTGRES_PASSWORD: SUPERUSER.password })
    .withExposedPorts(POSTGRES_PORT)
    .withTmpFs({ "/var/lib/postgresql": "rw" })
    .withWaitStrategy(Wait.forLogMessage(/database system is ready to accept connections/, 2))
    .start();
  const host = container.getHost();
  const port = container.getMappedPort(POSTGRES_PORT);
  const created = await createServiceDatabase({
    url: postgresUrl({ endpoint: { host, port, database: "postgres" }, role: SUPERUSER }),
    database: input.database,
  }).catch(async (error: unknown) => {
    await container.stop().catch(() => undefined);
    throw error;
  });
  const endpoint = { host, port, superuser: SUPERUSER, ...created };
  return { container, endpoint: { ...endpoint, url: postgresUrl({ endpoint, role: SUPERUSER }) } };
}
