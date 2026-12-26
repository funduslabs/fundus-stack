import { CONTAINER_IMAGES } from "@fundusstack/testing-sdk/environment";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "rolldown";
import { GenericContainer, type StartedNetwork, type StartedTestContainer, Wait } from "testcontainers";
import { FORWARD_TIMEOUT_MS } from "../service/startGateway.ts";

/** The MCP server's sources, which import the MCP SDK. */
const SERVER = fileURLToPath(new URL("../../containers/mcpServer/server.ts", import.meta.url));

/** Port of the MCP server in its container. */
const PORT = 8080;

/** Name of the MCP server on the run's network. */
const NAME = "mcp-server.test.internal";

/**
 * Starts the MCP server of a run (`test/containers/mcpServer/server.ts`,
 * policy 06 § 6.3 (8)) as a container on the run's network, which the
 * stub product of every worker forwards its `…/mcp` requests to: bundled
 * with the MCP SDK into one directory, which Node.js runs in the container.
 * Sessions keep the workers' scenarios apart.
 */
export async function startMcpServer(
  network: StartedNetwork,
): Promise<{ readonly container: StartedTestContainer; readonly url: string }> {
  const directory = mkdtempSync(join(tmpdir(), "fundus-mcp-server-"));
  try {
    await build({
      input: SERVER,
      platform: "node",
      logLevel: "warn",
      output: { dir: directory, entryFileNames: "server.mjs", format: "esm" },
    });
    const container = await new GenericContainer(CONTAINER_IMAGES.node)
      .withNetwork(network)
      .withNetworkAliases(NAME)
      .withCopyDirectoriesToContainer([{ source: directory, target: "/app", mode: 0o755 }])
      .withEnvironment({ PORT: String(PORT), FORWARD_TIMEOUT_MS: String(FORWARD_TIMEOUT_MS) })
      .withCommand(["node", "/app/server.mjs"])
      .withWaitStrategy(Wait.forLogMessage("listening"))
      .start();
    return { container, url: `http://${NAME}:${PORT}/mcp` };
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}
