import type { ILogger } from "@fundusstack/platform-sdk/core";
import type { IGatewayConfig } from "../config/interfaces/IGatewayConfig.ts";
import type { IInternalTransport } from "../transport/interfaces/IInternalTransport.ts";
import type { IServiceHosts } from "./interfaces/IServiceHosts.ts";
import { serviceHostsSchema } from "./schemas/serviceHostsSchema.ts";

/** How often the platform is asked; its configuration changes only with a restart of it. */
const INTERVAL_MS = 5_000;

/**
 * Keeps the hosts of the public addresses of single services
 * (`platform.serviceAddresses`) in the memory of this replica, so that no
 * request waits to learn whether its host is one, and an installation without
 * such an address answers every request as if there were none. It asks
 * `service-platform` at the start and then in the background
 * (`X-Fundus-Lookup: service-addresses`); while the platform does not answer,
 * the last answer holds. A platform that does not know the lookup (`400`) has
 * no such address.
 *
 * @param input - The configuration with the address of the platform, the logger for failed questions and the transport to it.
 * @returns The hosts.
 */
export function createServiceHosts(input: {
  readonly config: IGatewayConfig;
  readonly logger: ILogger;
  readonly transport: IInternalTransport;
}): IServiceHosts {
  let hosts: ReadonlySet<string> | undefined;
  let hasFailed = false;

  /** Asks once and keeps the answer. */
  const ask = async (): Promise<void> => {
    hosts = await askPlatform(input);
    hasFailed = false;
  };

  /** Asks in the background; only the first of several failures is logged. */
  const refresh = (): void => {
    void ask().catch((error: unknown) => {
      if (!hasFailed) input.logger.warn("the addresses of services could not be read", { error });
      hasFailed = true;
    });
  };

  refresh();
  const timer = setInterval(refresh, INTERVAL_MS);
  timer.unref();
  return {
    has: (host) => hosts?.has(host) === true,
    ensureKnown: async () => {
      if (hosts === undefined) await ask();
    },
    close: () => clearInterval(timer),
  };
}

/** The hosts the platform names; throws when it does not answer in time or with anything else. */
async function askPlatform(input: {
  readonly config: IGatewayConfig;
  readonly transport: IInternalTransport;
}): Promise<ReadonlySet<string>> {
  const answer = await input.transport.fetch(new URL("/", input.config.platformUrl), {
    headers: { "x-fundus-lookup": "service-addresses", "x-fundus-admission": "1" },
    redirect: "manual",
    signal: AbortSignal.timeout(input.config.durations.readinessTimeout),
  });
  if (answer.status !== 200) await answer.body?.cancel();
  if (answer.status === 400) return new Set();
  if (answer.status !== 200) throw new Error(`service-platform answered ${answer.status}.`);
  return new Set(serviceHostsSchema.parse(await answer.json()).hosts);
}
