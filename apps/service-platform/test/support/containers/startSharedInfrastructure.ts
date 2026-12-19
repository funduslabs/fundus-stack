import { startMailpit, startOtelCollector, startPostgres, startValkey } from "@fundusstack/testing";
import { Network } from "testcontainers";
import type { SharedInfrastructure } from "../interfaces/SharedInfrastructure.ts";
import { startWebhookReceiver } from "./startWebhookReceiver.ts";

/**
 * Enough connections for the platforms, replicas and steps of every worker
 * on one PostgreSQL (its default of 100 is not).
 */
const MAX_CONNECTIONS = 500;

/**
 * Starts what the workers of a feature run share: a network, PostgreSQL,
 * Valkey, Mailpit, the OpenTelemetry Collector with one receiver per worker
 * and the webhook receiver. Run by `scripts/runFeatures.ts` before Cucumber.
 *
 * @returns What the workers read (`FUNDUS_TEST_SHARED`), and how to stop it all.
 */
export async function startSharedInfrastructure(workers: number): Promise<{
  readonly shared: SharedInfrastructure;
  readonly stop: () => Promise<void>;
}> {
  const network = await new Network().start();
  const [postgres, valkey, mailpit, otelCollector, webhookReceiver] = await Promise.all([
    startPostgres({ database: "platform", network, maxConnections: MAX_CONNECTIONS }),
    startValkey({ network }),
    startMailpit({ network }),
    startOtelCollector({ network, receivers: workers }),
    startWebhookReceiver(network),
  ]);
  const containers = [postgres.container, valkey.container, mailpit.container, otelCollector.container];
  return {
    shared: {
      network: { id: network.getId(), name: network.getName() },
      postgres: { endpoint: postgres.endpoint, containerId: postgres.container.getId() },
      valkey: valkey.endpoint,
      mailpit: mailpit.endpoint,
      otelCollector: {
        containerId: otelCollector.container.getId(),
        networkUrls: Array.from(
          { length: workers },
          (_value, index) => otelCollector.networkUrlOf(index) ?? "",
        ),
      },
      webhookReceiver: {
        containerId: webhookReceiver.containerId,
        controlPort: webhookReceiver.controlPort,
        url: webhookReceiver.url,
      },
    },
    stop: async () => {
      await Promise.all([...containers, webhookReceiver.container].map((container) => container.stop()));
      await network.stop();
    },
  };
}
