import { findFreePort, type IServiceContainer } from "@fundusstack/testing-sdk/environment";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import { startReplicaBehindGateway } from "../service/startReplicaBehindGateway.ts";
import { STAND_IN_MAIL_SERVICE_SECRET } from "./STAND_IN_MAIL_SERVICE_SECRET.ts";
import { standInMailServicePathOf } from "./standInMailServicePathOf.ts";

/**
 * Starts a replica of the scenario's own whose mails go through the queue to
 * a mail service of the scenario's own, behind a gateway of its own, and sends the requests of the
 * scenario there from now on. Without a URL the mail service is the
 * scenario's stand-in at the webhook receiver, which answers `202`, as the
 * contract describes, until the scenario sets otherwise. Sign-ins of one
 * address are not limited, so a scenario can start many. Its Prometheus
 * endpoint joins `world.replicaMetricsUrls`, since every replica counts the
 * mails it hands over.
 *
 * @returns The replica.
 */
export async function startReplicaWithMailService(
  world: PlatformWorld,
  input: {
    /** The URL of the mail service; the stand-in when absent. */
    readonly url?: string;
    /** Durations of the replica, such as `signInCode`, over those of the tests. */
    readonly durations?: Readonly<Record<string, string>>;
    /** Other settings of `platform` by their dotted path, such as `rateLimits.signInCodesPerDay`. */
    readonly settings?: Readonly<Record<string, unknown>>;
  } = {},
): Promise<IServiceContainer> {
  const { webhookReceiver } = world.environment;
  const path = standInMailServicePathOf(world.scenarioId);
  if (input.url === undefined) await webhookReceiver.respondWith(path, 202);
  const durations = Object.entries(input.durations ?? {}).map(([name, value]) => ({
    path: ["platform", "durations", name],
    value,
  }));
  const settings = Object.entries(input.settings ?? {}).map(([path, value]) => ({
    path: ["platform", ...path.split(".")],
    value,
  }));
  const prometheusPort = await findFreePort();
  const replica = await startReplicaBehindGateway(world, {
    name: `mail-service-${world.scenarioId}-${world.replicas.length + 1}`,
    prometheusPort,
    config: {
      settings: [
        {
          path: ["platform", "mail", "service"],
          value: {
            url: input.url ?? `${webhookReceiver.internalUrl}${path}`,
            secret: STAND_IN_MAIL_SERVICE_SECRET,
          },
        },
        { path: ["platform", "rateLimits", "signInsPerAddress"], value: 1000 },
        ...durations,
        ...settings,
      ],
    },
  });
  world.replicaMetricsUrls.push(`http://127.0.0.1:${prometheusPort}/metrics`);
  return replica;
}
