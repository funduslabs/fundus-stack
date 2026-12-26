import { createServiceDatabase, postgresUrl, startSpiceDb } from "@fundusstack/testing-sdk/environment";
import type { StartedNetwork } from "testcontainers";
import type { SharedInfrastructure } from "../interfaces/SharedInfrastructure.ts";
import type { StartedContainers } from "../interfaces/StartedContainers.ts";
import { workerNumber } from "../workerNumber.ts";
import { STAND_IN_MAILBOX_PATH } from "../mail/STAND_IN_MAILBOX_PATH.ts";

/**
 * The data stores of this worker: a database of its own on the run's
 * PostgreSQL, a SpiceDB of its own on the run's network (the platform
 * rewrites its schema when a scenario changes a product's manifest, which
 * other workers must not see), the database of the run's Valkey numbered
 * like the worker, and the stand-in mail service at the run's webhook receiver.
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
    mailService: { url: `${shared.webhookReceiver.internalUrl}${STAND_IN_MAILBOX_PATH}` },
    postgresContainerId: shared.postgres.containerId,
    spiceDbContainerId: spiceDb.container.getId(),
    containers: [spiceDb.container],
  };
}
