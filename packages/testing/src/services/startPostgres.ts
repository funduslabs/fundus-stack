import { GenericContainer, Wait } from "testcontainers";
import type { IPostgresEndpoint } from "../interfaces/IPostgresEndpoint.ts";
import type { IStartPostgresArgs } from "../interfaces/IStartPostgresArgs.ts";
import type { IStartedContainer } from "../interfaces/IStartedContainer.ts";
import { createServiceDatabase } from "./createServiceDatabase.ts";
import { postgresUrl } from "./postgresUrl.ts";
import { CONTAINER_IMAGES } from "../constants/CONTAINER_IMAGES.ts";
import { onNetwork } from "./onNetwork.ts";

/** Port PostgreSQL listens on inside the container. */
const POSTGRES_PORT = 5432;

/** Name of PostgreSQL on the run's network. */
const NETWORK_NAME = "postgres";

/** The superuser of the test PostgreSQL. */
const SUPERUSER = { user: "postgres", password: "postgres" } as const;

/**
 * Starts PostgreSQL on a tmpfs with an empty database for the service and
 * its owner and application roles (`createServiceDatabase`). More
 * databases, e.g. one per product next to the platform, are created with
 * `createServiceDatabase` on the endpoint's `url`.
 *
 * @param input - The name of the service's database, its connection limit, the image, network and network name.
 * @returns The started container with the address, database and the superuser, owner and application roles.
 */
export async function startPostgres(
  input: IStartPostgresArgs,
): Promise<IStartedContainer<IPostgresEndpoint>> {
  const container = await postgresContainerOf(input).start();
  const host = container.getHost();
  const port = container.getMappedPort(POSTGRES_PORT);
  const created = await createServiceDatabase({
    url: postgresUrl({ endpoint: { host, port, database: "postgres" }, role: SUPERUSER }),
    database: input.database,
  }).catch(async (error: unknown) => {
    await container.stop().catch(() => undefined);
    throw error;
  });
  const endpoint = {
    host,
    port,
    superuser: SUPERUSER,
    ...created,
    ...(input.network === undefined
      ? {}
      : { network: { host: input.name ?? NETWORK_NAME, port: POSTGRES_PORT } }),
  };
  return { container, endpoint: { ...endpoint, url: postgresUrl({ endpoint, role: SUPERUSER }) } };
}

/** The PostgreSQL container on a tmpfs, not yet started, ready once it accepts connections on its published port. */
function postgresContainerOf(input: IStartPostgresArgs): GenericContainer {
  return (
    onNetwork(
      new GenericContainer(input.image ?? CONTAINER_IMAGES.postgres),
      input.network,
      input.name ?? NETWORK_NAME,
    )
      .withEnvironment({ POSTGRES_USER: SUPERUSER.user, POSTGRES_PASSWORD: SUPERUSER.password })
      .withCommand(
        input.maxConnections === undefined
          ? ["postgres"]
          : ["postgres", "-c", `max_connections=${input.maxConnections}`],
      )
      .withExposedPorts(POSTGRES_PORT)
      .withTmpFs({ "/var/lib/postgresql": "rw" })
      // The published port can open later than the log line, e.g. behind a VM's port forwarding.
      .withWaitStrategy(
        Wait.forAll([
          Wait.forLogMessage(/database system is ready to accept connections/, 2),
          Wait.forListeningPorts(),
        ]),
      )
  );
}
