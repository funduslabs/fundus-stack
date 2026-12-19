import { createServiceDatabase, postgresUrl, startSpiceDb } from "@fundusstack/testing";
import type { StartedNetwork } from "testcontainers";
import type { SharedInfrastructure } from "../interfaces/SharedInfrastructure.ts";
import type { StartedContainers } from "../interfaces/StartedContainers.ts";
import { workerNumber } from "../workerNumber.ts";

/**
 * The data stores of this worker: a database of its own on the run's
 * PostgreSQL, a SpiceDB of its own on the run's network (the platform
 * rewrites its schema when a scenario changes a product's manifest, which
 * other workers must not see), the database of the run's Valkey numbered
 * like the worker, and the run's Mailpit.
 */
export async function startContainers(
  shared: SharedInfrastructure,
  network: StartedNetwork,
): Promise<StartedContainers> {
  const worker = workerNumber();
  const server = shared.postgres.endpoint;
  const [created, spiceDb] = await Promise.all([
    createServiceDatabase({
      url: postgresUrl({ endpoint: { ...server, database: "postgres" }, role: server.superuser }),
      database: `platform_w${worker}`,
    }),
    startSpiceDb({ network, name: `spicedb.w${worker}.test.internal` }),
  ]);
  const endpoint = { ...server, ...created };
  return {
    postgres: { ...endpoint, url: postgresUrl({ endpoint, role: server.superuser }) },
    spiceDb: spiceDb.endpoint,
    valkey: {
      url: `${shared.valkey.url}/${worker}`,
      ...(shared.valkey.networkUrl === undefined
        ? {}
        : { networkUrl: `${shared.valkey.networkUrl}/${worker}` }),
    },
    mailpit: shared.mailpit,
    postgresContainerId: shared.postgres.containerId,
    spiceDbContainerId: spiceDb.container.getId(),
    containers: [spiceDb.container],
  };
}
