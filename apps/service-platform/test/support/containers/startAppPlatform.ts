import { stringify } from "yaml";
import { GenericContainer, type StartedNetwork, Wait } from "testcontainers";
import { hostOf } from "../service/hostOf.ts";
import { imageOf } from "../service/imageOf.ts";

/** Port of the image of `app-platform`, fixed in its `serve.mjs`. */
const PORT = 8080;

/** Where the image reads its `fundus.config.yaml` (`FUNDUS_CONFIG` of its Dockerfile). */
const CONFIG_FILE = "/etc/fundus/fundus.config.yaml";

/**
 * Starts the run's image of `app-platform` (policy 06 § 6.3 (9)) as a
 * container on the run's network, at `<name>.w<worker>.test.internal`,
 * which the gateways forward the host page to. With `tls` its section
 * `appPlatform` names the TLS files, copied into the container, and it
 * serves only mutual TLS with that internal authority, as in an
 * installation; without it the image serves plain HTTP with its own
 * configuration.
 *
 * @param input - The run's network, the name of the container and the TLS files.
 * @returns Its URL on the run's network and how to stop it.
 */
export async function startAppPlatform(input: {
  readonly network: StartedNetwork;
  readonly name: string;
  readonly tls?: {
    readonly certificateFile: string;
    readonly privateKeyFile: string;
    readonly authorityFile: string;
  };
}): Promise<{ readonly url: string; readonly stop: () => Promise<void> }> {
  const host = hostOf(input.name);
  let container = new GenericContainer(imageOf("appPlatform"))
    .withNetwork(input.network)
    .withNetworkAliases(host)
    .withWaitStrategy(Wait.forLogMessage("service started"));
  if (input.tls !== undefined) {
    const tls = {
      certificateFile: "/etc/fundus/tls/app-platform.crt",
      privateKeyFile: "/etc/fundus/tls/app-platform.key",
      authorityFile: "/etc/fundus/tls/ca.crt",
    };
    // The node user of the image reads them.
    container = container.withCopyFilesToContainer([
      { source: input.tls.certificateFile, target: tls.certificateFile, mode: 0o644 },
      { source: input.tls.privateKeyFile, target: tls.privateKeyFile, mode: 0o644 },
      { source: input.tls.authorityFile, target: tls.authorityFile, mode: 0o644 },
    ]);
    container = container.withCopyContentToContainer([
      { content: stringify({ appPlatform: { tls } }), target: CONFIG_FILE, mode: 0o644 },
    ]);
  }
  const started = await container.start();
  return {
    url: `${input.tls === undefined ? "http" : "https"}://${host}:${PORT}`,
    stop: async () => {
      await started.stop();
    },
  };
}
