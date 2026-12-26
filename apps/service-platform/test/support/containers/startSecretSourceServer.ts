import { CONTAINER_IMAGES } from "@fundusstack/testing-sdk/environment";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "rolldown";
import { GenericContainer, type StartedNetwork, Wait } from "testcontainers";
import type { SecretSourceServer, SourceSecretPlace } from "../interfaces/SecretSourceServer.ts";
import { hostOf } from "../service/hostOf.ts";

/** The source's server, which imports the fake source of `@fundusstack/testing-sdk`. */
const SERVER = fileURLToPath(new URL("../../containers/secretSource/server.ts", import.meta.url));

/** Port of the source in its container. */
const PORT = 8443;

/** Port of its control API in the container, published for the test. */
const CONTROL_PORT = 8081;

/**
 * Starts the secret source of a scenario in a container on the run's
 * network, where the way out reaches it as a tenant's system on a private
 * address, bundled into one directory, which Node.js runs.
 */
export async function startSecretSourceServer(input: {
  readonly name: string;
  readonly network: StartedNetwork;
}): Promise<SecretSourceServer> {
  const host = hostOf(input.name);
  const url = `http://${host}:${PORT}`;
  const directory = mkdtempSync(join(tmpdir(), "fundus-source-"));
  try {
    await build({
      input: SERVER,
      platform: "node",
      logLevel: "warn",
      // The fakes of `@fundusstack/testing-sdk` also import it, but the source starts no container.
      external: ["testcontainers"],
      treeshake: { moduleSideEffects: false },
      output: { dir: directory, entryFileNames: "server.mjs", format: "esm" },
    });
    const container = await new GenericContainer(CONTAINER_IMAGES.node)
      .withNetwork(input.network)
      .withNetworkAliases(host)
      .withExposedPorts(CONTROL_PORT)
      .withCopyDirectoriesToContainer([{ source: directory, target: "/app", mode: 0o755 }])
      .withEnvironment({ PORT: String(PORT), CONTROL_PORT: String(CONTROL_PORT), SOURCE_URL: url })
      .withCommand(["node", "/app/server.mjs"])
      // Through the published port, which a log line of the server can be ahead of.
      .withWaitStrategy(Wait.forHttp("/resolutions", CONTROL_PORT))
      .start();
    const control = `http://${container.getHost()}:${container.getMappedPort(CONTROL_PORT)}`;
    const send = async (path: string, body: unknown): Promise<void> => {
      const answered = await fetch(`${control}${path}`, { method: "POST", body: JSON.stringify(body) });
      if (!answered.ok) throw new Error(`The secret source refused ${path}: ${answered.status}.`);
    };
    return {
      url,
      container,
      setSecret: (secret) => send("/secrets", secret),
      removeSecret: (secret) => send("/removals", secret),
      setAvailable: (isAvailable) => send("/availability", isAvailable),
      resolutions: async () =>
        (await (await fetch(`${control}/resolutions`)).json()) as readonly SourceSecretPlace[],
      requestCount: async () => (await (await fetch(`${control}/requests`)).json()) as number,
    };
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}
